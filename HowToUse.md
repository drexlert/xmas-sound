# Weihnachtsglocke: Start nach Stromausfall

## Starten
1. Pi ans Stromnetz, etwa 2 Minuten warten.
2. JBL Flip ans Ladekabel und einschalten.
3. In MobaXterm per SSH verbinden: Host `glocke.fritz.box` (oder `192.168.178.86`), Benutzer `drexler` (**nicht root**).
4. Skript im Hintergrund starten Inkl. Logfile write:

   ```bash
   screen -dmS glocke bash -c 'cd ~/xmas && node glocke_xmas.js >> glocke.log 2>&1'
   ```

5. Prüfen:

   ```bash
   screen -ls
   curl -m 5 http://localhost:8080
   cat glocke.log
   ```

   Es muss genau **eine** Sitzung `glocke` geben, und die Seite muss `Box ist bereit` enthalten.
6. MobaXterm kann geschlossen werden.

## Läuten
Handy ins Heim-WLAN (nicht Gast-WLAN), `http://glocke.fritz.box:8080` öffnen, **Glocke läuten** tippen.

## Wenn etwas nicht geht

| Problem | Lösung |
|---|---|
| Seite zeigt `Warte auf die Box` | JBL einschalten, ein paar Sekunden warten, Seite neu laden |
| Box verbindet sich nicht | `bluetoothctl connect B8:F6:53:F0:E9:B9` |
| Seite lädt nicht | `http://192.168.178.86:8080` probieren, sonst Skript neu starten |
| Ausgabe ansehen | `screen -r glocke`, verlassen mit Strg+A, dann D |

## Neu starten
```bash
pkill -f glocke_xmas.js
screen -dmS glocke bash -c 'cd ~/xmas && node glocke_xmas.js >> glocke.log 2>&1'
```
