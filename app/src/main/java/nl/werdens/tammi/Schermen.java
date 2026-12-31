package nl.werdens.tammi;

import java.util.regex.Pattern;

/**
 * Vertaalt het missienummer uit een intent-extra naar een diepe link.
 *
 * <p>De rooktest op het toestel start de app met {@code -e missie 500}: dat extra is
 * een kaal nummer. Hier wordt het {@code "#speel500"}, waar de pagina op reageert.
 * Alleen een debuggable bouw komt hier langs (zie MainActivity). Deze klasse bevat
 * expres geen Android-imports, zodat een gewone javac/java-proef hem kan natrekken
 * zonder emulator.
 */
public final class Schermen {
    private static final Pattern NUMMER = Pattern.compile("^[0-9]{1,3}$");
    /** Waar de pagina op reageert: "#speel" gevolgd door het missienummer. */
    public static final String SOORT = "#speel";

    private Schermen() {
    }

    /**
     * @param extra   de waarde van het extra ("3", "500"); mag null zijn
     * @param hoogste het aantal missies dat het spel kent
     * @return "#speel3", of null als het nummer niet klopt
     */
    public static String uit(String extra, int hoogste) {
        if (extra == null) return null;
        String schoon = extra.trim();
        if (!NUMMER.matcher(schoon).matches()) return null;
        int nummer;
        try {
            nummer = Integer.parseInt(schoon);
        } catch (NumberFormatException fout) {
            return null;
        }
        if (nummer < 1 || nummer > hoogste) return null;
        return SOORT + nummer;
    }
}
