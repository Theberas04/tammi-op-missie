# Foto's uit de Android-emulator

Hier komen de schermafbeeldingen die de pijplijn op een echte emulator maakt
(`scripts/tammi-emulator-smoke.sh`):

* `tammi-start.png` — het startscherm
* `tammi-missie-3.png` — missie 3, meteen begonnen
* `tammi-missie-750.png` — missie 750, de zwaarste wereld
* `logcat.txt`, `activities.txt` — het bewijs erbij

De foto's worden na elke geslaagde ronde automatisch in de repo gezet. De controle
`scripts/check_screenshot.py` keurt een foto pas goed als er echt iets op staat,
zodat een leeg scherm de ronde niet haalt.
