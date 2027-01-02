package nl.werdens.tammi;

import android.app.Activity;
import android.content.Intent;
import android.content.pm.ApplicationInfo;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Bundle;
import android.speech.tts.TextToSpeech;
import android.util.Log;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowManager;
import android.webkit.ConsoleMessage;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import androidx.annotation.NonNull;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.webkit.WebViewAssetLoader;

import java.util.Locale;

/**
 * De app om Tammi op missie: één WebView met de spellenbundel erin.
 *
 * <p>Er is geen internet nodig: alles (spel, beelden, schil) zit in de APK. De
 * WebView laadt de bundel via de asset-loader op een https-adres, zodat opslag
 * (localStorage) blijft werken.
 */
public class MainActivity extends Activity {
    static final String BASIS = "https://appassets.androidplatform.net/assets/index.html";
    /** Zoveel missies kent het spel; dezelfde grens als in spel.js. */
    static final int HOOGSTE_MISSIE = 2000;
    private static final String TAG = "TammiApp";

    private WebView webView;
    private WebViewAssetLoader assetLoader;
    /** Of het spel gevraagd heeft het scherm aan te houden. */
    private boolean schermGewenst = false;
    /** Controleert automatisch op updates bij het opstarten. */
    private Bijwerken bijwerken;
    /** De stem van het toestel, voor het voorlezen van de tekstballonnen. */
    private SpraakBrug spraak;

    /**
     * De brug waar het spel om vraagt: zolang een missie loopt hoort het scherm aan
     * te blijven, want een missie duurt minuten en de telefoon mag niet midden in het
     * graven in slaap vallen. Buiten een missie mag hij gewoon uitvallen.
     */
    private class SchermBrug {
        @JavascriptInterface
        public void schermAan(final boolean aan) {
            runOnUiThread(() -> zetSchermFlag(aan));
        }
    }

    private void zetSchermFlag(boolean aan) {
        schermGewenst = aan;
        if (aan) {
            getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        } else {
            getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        }
    }

    /**
     * De brug voor het voorlezen: de stem van het toestel spreekt de tekstballonnen uit.
     * Staat er geen Nederlandse stem op het toestel, dan gebeurt er niets en blijft de
     * tekstballon gewoon staan — het spel mag hier nooit op blijven hangen.
     */
    private class SpraakBrug implements TextToSpeech.OnInitListener {
        private TextToSpeech tts;
        private boolean nederlands = false;

        SpraakBrug() {
            try {
                tts = new TextToSpeech(MainActivity.this, this);
            } catch (Exception fout) {
                Log.w(TAG, "spraak niet beschikbaar", fout);
            }
        }

        @Override
        public void onInit(int status) {
            if (status != TextToSpeech.SUCCESS || tts == null) { nederlands = false; return; }
            try {
                int r = tts.setLanguage(new Locale("nl", "NL"));
                nederlands = (r != TextToSpeech.LANG_MISSING_DATA && r != TextToSpeech.LANG_NOT_SUPPORTED);
                if (!nederlands) Log.i(TAG, "geen Nederlandse stem gevonden; alleen tekst");
            } catch (Exception fout) {
                nederlands = false;
                Log.w(TAG, "taal instellen mislukt", fout);
            }
        }

        @JavascriptInterface
        public void spreek(final String tekst) {
            if (tekst == null || tekst.trim().isEmpty()) return;
            runOnUiThread(() -> {
                try {
                    if (tts == null || !nederlands) return;
                    tts.speak(tekst, TextToSpeech.QUEUE_FLUSH, null, "tammi");
                } catch (Exception fout) {
                    Log.w(TAG, "spreken mislukt", fout);
                }
            });
        }

        @JavascriptInterface
        public void stop() {
            runOnUiThread(() -> {
                try { if (tts != null) tts.stop(); } catch (Exception fout) { /* stil */ }
            });
        }

        void sluit() {
            try {
                if (tts != null) { tts.stop(); tts.shutdown(); }
            } catch (Exception fout) { /* stil */ }
        }
    }

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        WindowCompat.setDecorFitsSystemWindows(getWindow(), false);

        assetLoader = new WebViewAssetLoader.Builder()
                .addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this))
                .build();

        webView = new WebView(this);
        webView.getSettings().setJavaScriptEnabled(true);
        webView.getSettings().setDomStorageEnabled(true);
        webView.getSettings().setMediaPlaybackRequiresUserGesture(false);
        webView.setBackgroundColor(0xFF173228);
        webView.addJavascriptInterface(new SchermBrug(), "TammiApp");
        spraak = new SpraakBrug();
        webView.addJavascriptInterface(spraak, "TammiSpraak");
        bijwerken = new Bijwerken(this, webView);
        webView.addJavascriptInterface(bijwerken, "TammiUpdate");
        webView.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                return assetLoader.shouldInterceptRequest(request.getUrl());
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                Log.i(TAG, "pagina klaar " + url + " titel=" + view.getTitle());
                view.evaluateJavascript(
                        "['stand='+(window.TammiOpname?window.TammiOpname.stand().stand:'geen'),"
                                + "'missies='+(window.TammiOpname?window.TammiOpname.missies():0),"
                                + "'missie='+(window.TammiOpname?(window.TammiOpname.stand().gekozen+1):0),"
                                + "'beelden='+Object.keys(window.TAMMI_BEELDEN||{}).length,"
                                + "'canvas='+document.querySelectorAll('#vlak canvas').length]"
                                + ".join('|')",
                        waarde -> Log.i("TammiSmoke", "DOM " + waarde));
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                if ("appassets.androidplatform.net".equals(uri.getHost())) return false;
                return true; // de app heeft geen andere bestemmingen
            }
        });
        webView.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onConsoleMessage(@NonNull ConsoleMessage bericht) {
                Log.i("TammiConsole", bericht.messageLevel() + " " + bericht.message());
                return true;
            }
        });

        // De WebView zelf negeert zijn eigen padding, dus de systeembalken komen op
        // een houder eromheen, niet op de WebView.
        FrameLayout houder = new FrameLayout(this);
        houder.setBackgroundColor(0xFF173228);
        houder.addView(webView, new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        ViewCompat.setOnApplyWindowInsetsListener(houder, (View weergave, WindowInsetsCompat randen) -> {
            Insets balken = randen.getInsets(WindowInsetsCompat.Type.systemBars()
                    | WindowInsetsCompat.Type.displayCutout());
            weergave.setPadding(balken.left, balken.top, balken.right, balken.bottom);
            return randen;
        });
        setContentView(houder);
        ViewCompat.requestApplyInsets(houder);

        if (savedInstanceState == null) {
            webView.loadUrl(startAdres(getIntent()));
        } else {
            webView.restoreState(savedInstanceState);
        }

        String versie = "?";
        try {
            versie = getPackageManager().getPackageInfo(getPackageName(), 0).versionName;
        } catch (PackageManager.NameNotFoundException fout) {
            Log.w(TAG, "versienaam niet te lezen", fout);
        }
        Log.i(TAG, "Tammi gestart versie=" + versie);
        // Controleer in de achtergrond op een update; blokkeert de UI niet.
        bijwerken.controleer();
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        if (intent != null) {
            // Een diepe link verandert alleen het hekje; de pagina herlaadt dus niet
            // en de eigen hashchange-luisteraar doet de rest.
            webView.loadUrl(startAdres(intent));
        }
    }

    /**
     * Het adres van de bundel. Alleen een debuggable bouw mag een missie meekrijgen,
     * zodat een uitgave niet van buitenaf te sturen is.
     */
    private String startAdres(Intent intent) {
        boolean debuggable = (getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0;
        if (!debuggable || intent == null) return BASIS;
        String diep = Schermen.uit(intent.getStringExtra("missie"), HOOGSTE_MISSIE);
        if (diep == null) {
            if (intent.hasExtra("missie")) {
                Log.w(TAG, "onbekende missie gevraagd: " + intent.getStringExtra("missie"));
            }
            return BASIS;
        }
        return BASIS + diep;
    }

    @Override
    protected void onPause() {
        // Op de achtergrond hoort het scherm niet aan te blijven; het spel pauzeert
        // daar toch al.
        getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        super.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        // Terug in het spel: als er nog een missie liep, blijft het scherm weer aan.
        if (schermGewenst) {
            getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        }
    }

    @Override
    protected void onDestroy() {
        if (spraak != null) spraak.sluit();
        if (webView != null) {
            webView.stopLoading();
            webView.destroy();
        }
        super.onDestroy();
    }

    @Override
    protected void onSaveInstanceState(@NonNull Bundle uit) {
        super.onSaveInstanceState(uit);
        webView.saveState(uit);
    }

    @Override
    public void onBackPressed() {
        if (webView != null && webView.canGoBack()) webView.goBack();
        else super.onBackPressed();
    }
}
