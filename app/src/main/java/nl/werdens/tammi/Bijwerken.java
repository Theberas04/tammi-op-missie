package nl.werdens.tammi;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.os.Handler;
import android.os.Looper;
import android.util.Log;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;

import androidx.core.content.FileProvider;

import org.json.JSONObject;

import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/**
 * Controleert bij het opstarten of er een nieuwe versie beschikbaar is op GitHub
 * en biedt de gebruiker aan die te downloaden en te installeren.
 *
 * <p>Alleen voor updates: het spel zelf werkt volledig offline. Geen update-check
 * als er geen netwerk is; fouten worden stil genegeerd.
 */
public class Bijwerken {

    private static final String TAG = "TammiBijwerken";
    private static final String RELEASES_URL =
            "https://api.github.com/repos/Theberas04/tammi-op-missie/releases/latest";
    private static final int TIMEOUT_MS = 8000;

    private final Activity activiteit;
    private final WebView webView;
    private final ExecutorService achtergrond = Executors.newSingleThreadExecutor();
    private final Handler ui = new Handler(Looper.getMainLooper());

    public Bijwerken(Activity activiteit, WebView webView) {
        this.activiteit = activiteit;
        this.webView = webView;
    }

    /** Start de controle in de achtergrond; blokkeert de UI niet. */
    public void controleer() {
        achtergrond.submit(this::checkVersie);
    }

    /** Geeft de huidige versienaam terug (bijv. "1.6.2"). */
    private String huidigeVersie() {
        try {
            return activiteit.getPackageManager()
                    .getPackageInfo(activiteit.getPackageName(), 0).versionName;
        } catch (PackageManager.NameNotFoundException e) {
            return "0.0.0";
        }
    }

    /** Vergelijkt twee versie-strings semantisch ("1.6.2" < "1.7.0" → true). */
    private boolean isNieuwer(String huidig, String nieuw) {
        try {
            String[] h = huidig.split("\\.");
            String[] n = nieuw.replaceAll("[^0-9.]", "").split("\\.");
            for (int i = 0; i < Math.max(h.length, n.length); i++) {
                int hi = i < h.length ? Integer.parseInt(h[i]) : 0;
                int ni = i < n.length ? Integer.parseInt(n[i]) : 0;
                if (ni > hi) return true;
                if (ni < hi) return false;
            }
        } catch (Exception e) { /* onvergelijkbare versies */ }
        return false;
    }

    private void checkVersie() {
        try {
            HttpURLConnection verbinding = (HttpURLConnection) new URL(RELEASES_URL).openConnection();
            verbinding.setConnectTimeout(TIMEOUT_MS);
            verbinding.setReadTimeout(TIMEOUT_MS);
            verbinding.setRequestProperty("Accept", "application/vnd.github.v3+json");
            verbinding.setRequestProperty("User-Agent", "TammiApp/" + huidigeVersie());

            if (verbinding.getResponseCode() != 200) return;

            StringBuilder tekst = new StringBuilder();
            try (InputStream invoer = verbinding.getInputStream()) {
                byte[] buf = new byte[4096];
                int gelezen;
                while ((gelezen = invoer.read(buf)) != -1) tekst.append(new String(buf, 0, gelezen));
            }
            verbinding.disconnect();

            JSONObject release = new JSONObject(tekst.toString());
            String nieuweVersie = release.optString("tag_name", "").replace("v", "");
            String naam = release.optString("name", nieuweVersie);
            String body = release.optString("body", "");

            // Zoek het APK-asset in de release.
            String apkUrl = null;
            org.json.JSONArray assets = release.optJSONArray("assets");
            if (assets != null) {
                for (int i = 0; i < assets.length(); i++) {
                    JSONObject asset = assets.getJSONObject(i);
                    String assetNaam = asset.optString("name", "");
                    if (assetNaam.endsWith(".apk")) {
                        apkUrl = asset.optString("browser_download_url");
                        break;
                    }
                }
            }

            String huidig = huidigeVersie();
            Log.i(TAG, "Huidige versie: " + huidig + ", beschikbaar: " + nieuweVersie);

            if (!isNieuwer(huidig, nieuweVersie) || apkUrl == null) return;

            final String definitieveApkUrl = apkUrl;
            final String definitieveNaam = naam;
            final String definitieveBody = body.length() > 200 ? body.substring(0, 200) + "…" : body;

            ui.post(() -> toonUpdateDialog(definitieveNaam, definitieveBody, definitieveApkUrl));

        } catch (Exception e) {
            Log.w(TAG, "Update-controle mislukt: " + e.getMessage());
        }
    }

    private void toonUpdateDialog(String naam, String body, String apkUrl) {
        if (activiteit.isFinishing() || activiteit.isDestroyed()) return;
        String bericht = "Versie " + naam + " is beschikbaar.\n";
        if (!body.isEmpty()) bericht += "\n" + body;

        new AlertDialog.Builder(activiteit)
                .setTitle("Update beschikbaar")
                .setMessage(bericht)
                .setPositiveButton("Bijwerken", (d, w) -> downloadEnInstalleer(apkUrl))
                .setNegativeButton("Later", null)
                .show();
    }

    private void downloadEnInstalleer(String apkUrl) {
        // Meld aan JavaScript dat de download begint.
        if (webView != null) {
            webView.post(() -> webView.evaluateJavascript(
                    "if(window.TammiSchil&&window.TammiSchil.updateMelding)" +
                    "window.TammiSchil.updateMelding('downloaden');", null));
        }
        achtergrond.submit(() -> {
            try {
                File updateMap = new File(activiteit.getCacheDir(), "updates");
                if (!updateMap.exists() && !updateMap.mkdirs()) throw new Exception("map niet aan te maken");
                File apkBestand = new File(updateMap, "tammi-update.apk");

                HttpURLConnection verbinding = (HttpURLConnection) new URL(apkUrl).openConnection();
                verbinding.setConnectTimeout(TIMEOUT_MS);
                verbinding.setReadTimeout(60000); // grote download: ruimer
                verbinding.connect();
                int grootte = verbinding.getContentLength();

                try (InputStream invoer = verbinding.getInputStream();
                     FileOutputStream uitvoer = new FileOutputStream(apkBestand)) {
                    byte[] buf = new byte[8192];
                    int gelezen, totaal = 0;
                    while ((gelezen = invoer.read(buf)) != -1) {
                        uitvoer.write(buf, 0, gelezen);
                        totaal += gelezen;
                        if (grootte > 0 && webView != null) {
                            final int voortgang = totaal * 100 / grootte;
                            webView.post(() -> webView.evaluateJavascript(
                                    "if(window.TammiSchil&&window.TammiSchil.updateMelding)" +
                                    "window.TammiSchil.updateMelding('downloaden " + voortgang + "%');", null));
                        }
                    }
                }
                verbinding.disconnect();
                ui.post(() -> installeerApk(apkBestand));

            } catch (Exception e) {
                Log.e(TAG, "Download mislukt: " + e.getMessage());
                ui.post(() -> {
                    if (!activiteit.isFinishing()) {
                        new AlertDialog.Builder(activiteit)
                                .setTitle("Download mislukt")
                                .setMessage("Probeer het later opnieuw.")
                                .setPositiveButton("OK", null)
                                .show();
                    }
                });
            }
        });
    }

    private void installeerApk(File apkBestand) {
        try {
            Uri uri = FileProvider.getUriForFile(
                    activiteit, activiteit.getPackageName() + ".fileprovider", apkBestand);
            Intent install = new Intent(Intent.ACTION_VIEW);
            install.setDataAndType(uri, "application/vnd.android.package-archive");
            install.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
            activiteit.startActivity(install);
        } catch (Exception e) {
            Log.e(TAG, "Installatie mislukt: " + e.getMessage());
        }
    }

    /** Geeft de huidige versienaam terug aan JavaScript. */
    @JavascriptInterface
    public String versie() {
        return huidigeVersie();
    }
}
