package nl.werdens.tammi;

import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Proef op {@link Schermen}: welk missienummer uit een intent-extra mag wel en welk
 * niet? De rooktest start de app met {@code -e missie 3}; dat is een kaal nummer.
 *
 * Draaien: zie tools/zelfcontrole.py of
 *   javac -d /tmp/jtests tests/nl/werdens/tammi/SchermenTest.java app/src/main/java/nl/werdens/tammi/Schermen.java
 *   java -cp /tmp/jtests nl.werdens.tammi.SchermenTest
 */
public final class SchermenTest {
    private static int fouten = 0;

    public static void main(String[] args) {
        int hoogste = 2000;

        Map<String, String> moetKloppen = new LinkedHashMap<>();
        moetKloppen.put("1", "#speel1");
        moetKloppen.put("3", "#speel3");
        moetKloppen.put("150", "#speel150");
        moetKloppen.put("500", "#speel500");
        moetKloppen.put("750", "#speel750");
        moetKloppen.put("1999", "#speel1999");
        moetKloppen.put("2000", "#speel2000");
        moetKloppen.put(" 12 ", "#speel12");        // spaties eromheen mogen

        for (Map.Entry<String, String> paar : moetKloppen.entrySet()) {
            String uit = Schermen.uit(paar.getKey(), hoogste);
            if (!paar.getValue().equals(uit)) {
                fout("\"" + paar.getKey() + "\" gaf " + uit + ", verwacht " + paar.getValue());
            }
        }

        String[] moetFalen = {
            null, "", "   ", "0", "2001", "9999", "speel3", "missie3", "#speel3",
            "-1", "3.5", "3 4", "+3", "abc", "javascript:alert(1)", "０３", "1e2",
        };
        for (String extra : moetFalen) {
            String uit = Schermen.uit(extra, hoogste);
            if (uit != null) {
                fout("\"" + extra + "\" werd ten onrechte toegelaten als " + uit);
            }
        }

        if (fouten > 0) {
            System.err.println(fouten + " fout(en) in Schermen");
            System.exit(1);
        }
        System.out.println("Schermen: " + moetKloppen.size() + " nummers toegelaten, "
                + moetFalen.length + " waarden geweigerd - goed");
    }

    private static void fout(String bericht) {
        fouten++;
        System.err.println("FOUT: " + bericht);
    }
}
