# Jugendhilfe-Dokumentation – PWA v0.1

Lokaler Prototyp für bis zu 4 Kinder.

## Start
Die Dateien müssen über HTTP(S) ausgeliefert werden, damit Service Worker/PWA funktionieren.
Für einen lokalen Test z.B.:
python3 -m http.server 8080

Dann im Browser http://localhost:8080 öffnen.

Auf dem iPhone sollte die PWA über eine HTTPS-Adresse geöffnet werden. Danach kann sie zum Home-Bildschirm hinzugefügt werden.

## Datenschutz
Dieser Prototyp speichert Daten in localStorage im Browser. Das ist für einen technischen Prototypen gedacht und NICHT als ausreichende Sicherheitsarchitektur für den produktiven Einsatz mit Jugendhilfedaten.

Die Backup-Funktion ist in v0.1 ein unverschlüsseltes JSON-Backup. Vor einem echten Einsatz müssen Verschlüsselung, Zugriffsschutz, sichere Backups, Löschkonzept und Datenschutzanforderungen umgesetzt und geprüft werden.

## Voice-to-Text
Es gibt eine Web-Speech-Integration, soweit der Browser sie unterstützt. Auf iPhones kann alternativ die Diktierfunktion der iOS-Tastatur verwendet werden.
