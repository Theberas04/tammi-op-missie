package nl.werdens.tammi;

import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Vertaalt een schermnaam uit een intent-extra naar een diepe link.
 *
 * <p>Alleen een debuggable bouw mag hier langskomen (zie MainActivity). Deze klasse
 * bevat expres geen Android-imports, zodat een gewone javac/java-proef hem kan
 * natrekken zonder emulator.
 */
public final class Schermen {
    private static final Pattern PATROON = Pattern.compile("^(missie|speel)([0-9]{1,3})$");

    private Schermen() {
    }

    /**
     * @param naam  de waarde van het extra ("speel500", "missie12"); mag null zijn
     * @param hoogste het aantal missies dat het spel kent
     * @return "#speel500" of "#missie12", of null als de naam niet klopt
     */
    public static String uit(String naam, int hoogste) {
        if (naam == null) return null;
        Matcher m = PATROON.matcher(naam);
        if (!m.matches()) return null;
        int nummer;
        try {
            nummer = Integer.parseInt(m.group(2));
        } catch (NumberFormatException fout) {
            return null;
        }
        if (nummer < 1 || nummer > hoogste) return null;
        return "#" + m.group(1) + nummer;
    }
}
