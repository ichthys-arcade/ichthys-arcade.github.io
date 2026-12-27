# Ichthys
- Verlinke nur echte, eigenständige Spiele. Pro Spiel in games.js einen Eintrag mit title und vollständiger HTTPS-url ergänzen. Reihenfolge entspricht der Anzeige.
- Keine eingebetteten Spiele oder Trackingdienste. Relative Pfade beibehalten.
- In index.html Version und datierten Verlauf aktualisieren. Made by LH (Eitoon) beibehalten.
- Neue Offline-Dateien in sw.js aufnehmen. Mobile Ansicht, leere und gefüllte Galerie, Direktlinks, Dialoge und Offline-Start prüfen.
- Änderungen an main werden automatisch veröffentlicht.

Die Galerie liegt auf https://ichthys-arcade.github.io/. Jedes Spiel bekommt ein eigenes Repository und einen eigenen Pfad. Keine Anfragen der Spiele im Service Worker der Galerie abfangen. Speicher pro Spiel benennen.

## Datenschutz für Galerie und alle neuen Webapps
- Diese Regeln in die AGENTS.md jedes Spiel-Repositories übernehmen. Die App muss mobil installierbar und ohne KI-Dienst nutzbar sein.
- Keine Werbung, Registrierung, Analyse, Nutzerverfolgung oder unnötigen externen Dienste. Nur erforderliche Daten verarbeiten. Keine Geheimnisse im öffentlichen Code.
- Spielstände standardmäßig nur lokal speichern. Einen klaren Löschbefehl pro Spiel mit Bestätigung anbieten. Nur eigene benannte Schlüssel, Datenbanken und Caches löschen. Kein globales clear().
- Im Footer jeder App die zentrale Seite https://ichthys-arcade.github.io/datenschutz/ mit eigenen Links für Datenschutz und Impressum (#impressum) verlinken. Vor Veröffentlichung beide Ziele testen.
- Vor jeder Funktionsänderung Datenflüsse, Empfänger, Speicherfristen, Rechtsgrundlage und mögliche Einwilligung prüfen. Besonderheiten je Spiel vor Freischaltung zentral dokumentieren. Einwilligungspflichtige Funktionen erst nach Zustimmung starten und Widerruf ermöglichen.
- Kontaktangaben nur nach ausdrücklicher Freigabe öffentlich speichern. Keine Entwürfe mit Platzhaltern live stellen.

## Sprachen für Galerie und neue Webapps
- Deutsch und Englisch für alle Oberflächentexte, Installationshinweise, Versionseinträge und rechtlichen Hinweise anbieten. Sprache aus den Browserpräferenzen ermitteln, bei fehlender Übereinstimmung Englisch verwenden.
- Über 🌐 zwischen Automatisch, Deutsch und Englisch wechseln. Manuelle Auswahl nur lokal speichern. Automatisch entfernt die Auswahl.
- Übersetzungen lokal und offline verfügbar halten. In der Galerie bei jeder Textänderung die deutschen Schlüssel und englischen Texte in i18n.js abgleichen. Auch bei deaktiviertem Speicher muss die Sprachwahl auf der aktuellen Seite funktionieren.
