# Abū Bakr Aid Foundation · Launchplan

**Stand vor Veröffentlichung** Die Foundation hat Marke, Inhalte, Missionstexte und Kontakt freigegeben. Der Rechtsträger, die rechtliche Prüfung und die finale Veröffentlichung sind noch offen. Ein Push löst laut vercel.json keinen automatischen Git-Build aus. Der gehostete Build verlangt zusätzlich zwei Freigaben für genau denselben Commit. Der Code prüft die Vollständigkeit und Zuordnung der Angaben. Die inhaltliche Rechtsprüfung bleibt erforderlich.

## Deliverables Required from Sadiq

| Thema | Benötigt |
| --- | --- |
| Spaceship | Exakten Domainnamen und gewünschte Hauptadresse mit oder ohne www bestätigen. DNS-Änderungen später im autorisierten Konto durchführen oder delegierten Zugriff für diese Domain bereitstellen. |
| Betreiber | Rechtlicher Name, Rechtsform, Sitzland, vollständige zustellfähige Anschrift und vertretungsberechtigte Person. Register, Nummer, Aufsicht, weitere Kontaktdaten und sonstige Pflichtangaben soweit einschlägig. |
| Datenschutz | Verantwortliche Stelle, Zielmärkte, zuständige Kontaktstelle, tatsächliche Aufbewahrung und Löschung von Anfragen sowie etwaige weitere Dienstleister bestätigen. |
| PayPal, optional | Kontoland und Kontotyp, verifizierter Empfängername, Nachweis der Berechtigung zur Sammlung für die Foundation und ein von PayPal erzeugter Spendenbutton. Alternativ bis zum offiziellen Konto deaktiviert lassen. |
| Freigabe | Geprüfte Rechtstexte für den endgültigen Stand. Anschließend Sadiqs ausdrückliches Ja zur Veröffentlichung dieses Standes. |

Keine Passwörter, Kontozugangsdaten, Zahlungsdaten, Identitätsdokumente oder privaten Schlüssel in das Repository oder den Chat übernehmen.

## Rechtsprüfung und Datenschutz

Die Sprache des Auftrags und der Ort eines Projekts bestimmen für sich genommen keine Rechtsordnung. Betreiber, Sitz, Zielmärkte und tatsächliche Tätigkeiten entscheiden über die einschlägigen Pflichten. Folgende Punkte vor dem Launch fachlich prüfen und nur öffentliche Angaben in [publication.js](src/publication.js) übernehmen.

1. Vollständige Anbieterinformationen unter /legal/ und erforderliche Registerangaben, zuständige Stellen und redaktionelle Verantwortlichkeit je nach Rechtslage. Rechtsform und mögliche Gemeinnützigkeit getrennt prüfen.
2. Unter /privacy/ den Verantwortlichen, Zwecke und Rechtsgrundlagen, Empfänger, Speicherfristen, Löschprozesse, Betroffenenrechte und zuständige Beschwerdestelle konkretisieren. Bei Auslandsübermittlungen die tatsächlichen Garantien dokumentieren. Vertrags- und Logeinstellungen von Vercel und den Einsatz des bestätigten Gmail-Postfachs prüfen. Bei Aktivierung von PayPal auch die Datenverarbeitung durch den Empfänger berücksichtigen.
3. Bestehende Inhaltsfreigabe dokumentieren und Bildrechte sowie Einwilligungen für die veröffentlichten Medien intern vorhalten. Keine Belege mit personenbezogenen Daten hochladen.
4. Überprüfen, dass eingebettete Tracker und Marketing-Cookies weiterhin fehlen. Auf der tatsächlich ausgelieferten Domain erneut prüfen. Eine Änderung am Hosting, an Analysewerkzeugen oder am Zahlungsweg kann eine neue Bewertung erfordern.

## PayPal

Die vorläufige Adresse allein belegt weder Kontoinhaberschaft noch Empfangsberechtigung. Derzeit ist `publication.paypal` auf `null` gesetzt. Die lokale Website zeigt eine Kontaktmöglichkeit und lädt keinen PayPal-Code. Ein Launch ohne Onlinezahlungen bleibt möglich.

Vor Aktivierung im Konto Empfangsfähigkeit für Spenden im Kontoland, etwaige Einschränkungen, Kontoinhaber und Bevollmächtigung prüfen. Bei Sammlung über Dritte deren Funktion, Weiterleitung, Abrechnung, Gebühren und Erstattungen verbindlich klären und transparent darstellen. Bei Unklarheit auf das offizielle Konto warten.

Für die umgesetzte Variante einen [von PayPal gehosteten Spendenbutton](https://developer.paypal.com/sdk/donate/) verwenden. Das geprüfte Objekt enthält `buttonId` mit der öffentlichen 13-stelligen Kennung, `displayName` mit dem exakten PayPal-Empfängernamen und `capacity` mit der Rolle und dem Zahlungsweg. Erst nach Abgleich der PayPal-Ansicht und Berechtigung `verified` auf `true` setzen. Die Konfiguration akzeptiert keine freie Ziel-URL. Die Website bietet keine Zahlungsbestätigung und verspricht keine Steuervergünstigung.

Empfängername, Währung, Gebühren, mögliche Wiederholung und Abbruch in der PayPal-Testumgebung prüfen. Für den echten Button vor Freischaltung die Empfängeranzeige direkt bei PayPal abgleichen. Keine echte Zahlung für einen Funktionstest auslösen. Bei Empfängeränderungen den Button deaktivieren und erneut verifizieren.

## Vercel und Spaceship

1. Das bestehende Vercel-Projekt `abubakraid` verwenden. Framework Other, Node 24, Root im Repository-Stamm. Die versionierte [Vercel-Konfiguration](vercel.json) setzt `npm ci --ignore-scripts --omit=dev`, `npm run build:vercel` und `dist`. In `public/` liegen nur statische Ressourcen. Die erzeugten HTML-Seiten liegen in `dist/`. Vor einer manuellen Vorschau von `launch/vercel-readiness` den Anmeldeschutz von Vercel prüfen. Der Preview-Build enthält weder Zahlungslink noch Sitemap. Keine Vorschau auf eine Produktionsdomain legen. Vor dem Launch sicherstellen, dass der Produktionszweig die geprüfte Build-Konfiguration enthält.
2. Vom Betreiber bestätigte Domain und www-Variante im Projekt vorsehen. Bestehende DNS-Zone sichern. Prüfen, welche Nameserver autoritativ sind. Bei externer DNS-Verwaltung die Einträge dort setzen. Keine Änderung der Nameserver oder Übertragung der Domain erforderlich.
3. Projektspezifische Sollwerte aus Vercel Domains ermitteln. Die folgende Tabelle ist ein Arbeitsplan. Es gibt noch keine bestätigten Zielwerte. Änderungen, die Traffic umleiten, erst nach der Freigabe ausführen.

| Spaceship-Typ | Host | Inhalt |
| --- | --- | --- |
| A | @ | Exakte von Vercel für die Apex-Domain empfohlene IPv4-Adresse |
| CNAME | www | Vollständiges von Vercel genanntes Ziel für www |
| TXT | Von Vercel genannter Host, häufig _vercel | Nur bei angeforderter Inhaberprüfung den exakt ausgegebenen Wert ergänzen |

Bei abweichender Anzeige gelten die tatsächlichen Vorgaben des Projekts. Konflikte mit vorhandenen A-, AAAA-, CNAME- und CAA-Einträgen prüfen. DNSSEC, MX, SPF, DKIM, DMARC, fremde TXT- und Subdomain-Einträge erhalten. Gewählte Hauptadresse in `SITE_URL` eintragen und die zweite Variante in Vercel dauerhaft unter Erhalt von Pfad und Query umleiten.

4. Für den Standardfall mit einer A-Adresse die Umgebung mit `DNS_APEX`, `VERCEL_APEX_A`, `VERCEL_WWW_CNAME` und gegebenenfalls `VERCEL_OWNERSHIP_TXT` für _vercel befüllen. `npm run check:dns` prüft öffentliche Antworten ohne Schreibzugriff. NS-Ausgabe mit dem autoritativen Anbieter abgleichen. Zusätzlich den Status in Vercel, DNS-Propagation und das Zertifikat für beide Hosts prüfen.

## Technische Freigabe

- Auf dem finalen Commit `npm ci`, `npm audit`, `npm test` und einen lokalen Durchlauf mit der bestätigten `SITE_URL` ausführen. Mobilgeräte, Tastatur, Screenreader, Textvergrößerung und langsames Netz einbeziehen. Lokale Dateien dienen der Prüfung. Die Prüfung umfasst im aktuellen Stand keinen Live-Zahlungsverkehr.
- Vercel-Systemvariablen für Git-Revision und Produktionsziel verfügbar machen. `LEGAL_REVIEW_SHA` erst nach erfolgreicher Rechtsprüfung und `LAUNCH_APPROVED_SHA` erst nach Sadiqs abschließender Freigabe setzen. Beide müssen der vollständigen `VERCEL_GIT_COMMIT_SHA` entsprechen. Beide Werte nur im Produktionskontext pflegen und die Änderungsrechte einschränken.
- Erst nach beiden Freigaben den geprüften Git-Commit manuell als Produktion bauen lassen. Keine vorgefertigten Dateien hochladen, die die Build-Prüfung umgehen. Den finalen Stand über HTTPS mit beiden Hostnamen, Fehlerseite, Sicherheitsheadern, Canonicals, Sitemap, robots.txt, E-Mail-Links, Videos und Website-Navigation verifizieren.
- Bei Problemen die betroffene Version in Vercel zurücknehmen. Eine vorhandene freigegebene Vorgängerversion wiederherstellen oder beim ersten Launch den Zugriff sperren und gegebenenfalls die gesicherte Zone zurückspielen. Erst nach erneuter Prüfung veröffentlichen.
