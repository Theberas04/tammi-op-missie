package nl.werdens.tammi;

import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Proef op {@link Schermen}: welke schermnamen mogen wel en welke niet?
 *
 * Draaien: zie tools/zelfcontrole.py of
 *   javac -d /tmp/jtests tests/nl/werdens/tammi/SchermenTest.java app/src/main/java/nl/werdens/tammi/Schermen.java
 *   java -cp /tmp/jtests nl.werdens.tammi.SchermenTest
 */
public final class SchermenTest {
    private static int fouten = 0;

    public static void main(String[] args) {
        int hoogste = 500;

        Map<String, String> moetKloppen = new LinkedHashMap<>();
        moetKloppen.put("missie1", "#missie1");
        moetKloppen.put("speel1", "#speel1");
        moetKloppen.put("speel500", "#speel500");
        moetKloppen.put("missie500", "#missie500");
        moetKloppen.put("speel150", "#speel150");

        for (Map.Entry<String, String> paar : moetKloppen.entrySet()) {
            String uit = Schermen.uit(paar.getKey(), hoogste);
            if (!paar.getValue().equals(uit)) {
                fout(paar.getKey() + " gaf " + uit + ", verwacht " + paar.getValue());
            }
        }

        String[] moetFalen = {
            null, "", "speel0", "speel501", "missie501", "speel", "missie",
            "speel1000", "speel12x", "javascript:alert(1)", "speel-1", "SPEEL3",
            "speel 3", "#speel3", "missie3.5", "level3",
        };
        for (String naam : moetFalen) {
            String uit = Schermen.uit(naam, hoogste);
            if (uit != null) {
                fout("\"" + naam + "\" werd ten onrechte toegelaten als " + uit);
            }
        }

        if (fouten > 0) {
            System.err.println(fouten + " fout(en) in Schermen");
            System.exit(1);
        }
        System.out.println("Schermen: " + moetKloppen.size() + " namen toegelaten, "
                + moetFalen.length + " namen geweigerd — goed");
    }

    private static void fout(String bericht) {
        fouten++;
        System.err.println("FOUT: " + bericht);
    }
}
