# Abū Bakr Aid Foundation · Launchplan

**Stand vor Veröffentlichung** Die Foundation hat Marke, Inhalte, Missionstexte und Kontakt freigegeben. Der bestätigte öffentliche Markenname Abu Bakr Aid Foundation wird im Markenauftritt als Abū Bakr Aid Foundation geschrieben. Eingetragener Name in Nigeria ist Abu Bakr Legacy Foundation. Die Prüfung der Pflichtangaben und die finale Veröffentlichung stehen noch aus. Ein Push löst laut vercel.json keinen automatischen Git-Build aus. Der gehostete Build verlangt zusätzlich zwei Freigaben für genau denselben Commit. Der Code prüft die Vollständigkeit und Zuordnung der Angaben. Die inhaltliche Rechtsprüfung bleibt erforderlich.

## Deliverables Required from Sadiq

| Thema | Benötigt |
| --- | --- |
| Spaceship, später möglich | Für die eigene Domain den exakten Domainnamen und gewünschte Hauptadresse mit oder ohne www bestätigen. DNS-Änderungen später im autorisierten Konto durchführen oder delegierten Zugriff für diese Domain bereitstellen. |
| Betreiber | CAC-Nummer, Eintragungsdatum, Anschrift und Funktion des Chairman sind mit den Unterlagen abgeglichen. Vor der Übernahme personenbezogener Angaben auf Vercel den zulässigen Empfängerkreis klären. Vor einer öffentlichen Anzeige prüfen, welche Angaben zur Anschrift und Vertretung erforderlich und zur Veröffentlichung freigegeben sind. |
| Datenschutz | Verantwortliche Stelle, Zielmärkte, zuständige Kontaktstelle, tatsächliche Aufbewahrung und Löschung von Anfragen sowie etwaige weitere Dienstleister bestätigen. |
| PayPal, optional | Kontotyp und tatsächliche Empfängeranzeige in PayPal prüfen. Erlaubnis von PayPal für diese Sammlung, Vollmacht der Foundation und Abwicklung der Weiterleitung einschließlich Gebühren und Erstattungen klären. Alternativ bis zum offiziellen Konto deaktiviert lassen. |
| Freigabe | Geprüfte Rechtstexte für den endgültigen Stand. Anschließend Sadiqs ausdrückliches Ja zur Veröffentlichung dieses Standes. |

Keine Passwörter, Kontozugangsdaten, Zahlungsdaten, Identitätsdokumente oder privaten Schlüssel in das Repository oder den Chat übernehmen.

## Rechtsprüfung und Datenschutz

Für die lokale Prüfung von `/legal/` kann der Build mit `LOCAL_OPERATOR_REVIEW=1` sowie `REVIEW_REGISTERED_ADDRESS` und `REVIEW_CHAIRMAN` ausgeführt werden. Werte nur lokal bereitstellen. Der Entwurf landet in einem eigenen temporären Verzeichnis außerhalb von `dist`. Bei Vercel werden diese Variablen ignoriert. Die vollständige Registeranschrift und der Name des Chairman bleiben außerhalb des öffentlichen Repositorys. Der private Prüfstand ersetzt weder die Freigabe zur Veröffentlichung noch eine Zahlungsberechtigung.

Für Nigeria sind insbesondere die Informationspflichten nach Abschnitt 27, die Rechte nach Abschnitten 34 bis 38, Auslandsübermittlungen nach Abschnitten 41 bis 43 und das Beschwerderecht nach Abschnitt 46 des [Nigeria Data Protection Act 2023](https://ndpc.gov.ng/wp-content/uploads/2024/03/Nigeria_Data_Protection_Act_2023.pdf) zu prüfen. Artikel 27 der [Umsetzungsrichtlinie der NDPC von 2025](https://ndpc.gov.ng/wp-content/uploads/2025/07/NDP-ACT-GAID-2025-MARCH-20TH.pdf) behandelt die konkreten Hinweise an Betroffene. Die Datenschutzerklärung muss den tatsächlichen Betrieb abbilden.

Die Sprache des Auftrags und der Ort eines Projekts bestimmen für sich genommen keine Rechtsordnung. Betreiber, Sitz, Zielmärkte und tatsächliche Tätigkeiten entscheiden über die einschlägigen Pflichten. Folgende Punkte vor dem Launch fachlich prüfen und nur öffentliche Angaben in [publication.js](src/publication.js) übernehmen.

1. Vollständige Anbieterinformationen unter /legal/ und erforderliche Registerangaben, zuständige Stellen und redaktionelle Verantwortlichkeit je nach Rechtslage. Rechtsform und mögliche Gemeinnützigkeit getrennt prüfen.
2. Unter /privacy/ den Verantwortlichen, Zwecke und Rechtsgrundlagen, Empfänger, Speicherfristen, Löschprozesse, Betroffenenrechte und zuständige Beschwerdestelle konkretisieren. Bei Auslandsübermittlungen die tatsächlichen Garantien dokumentieren. Vertrags- und Logeinstellungen von Vercel und den Einsatz des bestätigten Gmail-Postfachs prüfen. Bei Aktivierung von PayPal auch die Datenverarbeitung durch den Empfänger berücksichtigen.
3. Bestehende Inhaltsfreigabe dokumentieren und Bildrechte sowie Einwilligungen für die veröffentlichten Medien intern vorhalten. Keine Belege mit personenbezogenen Daten hochladen.
4. Überprüfen, dass eingebettete Tracker und Marketing-Cookies weiterhin fehlen. Auf der tatsächlich ausgelieferten Domain erneut prüfen. Eine Änderung am Hosting, an Analysewerkzeugen oder am Zahlungsweg kann eine neue Bewertung erfordern.

## PayPal

Ein angegebener Kontoinhaber und eine E-Mail-Adresse allein belegen keine Empfangsberechtigung. Derzeit ist `publication.paypal` auf `null` gesetzt. Die lokale Website zeigt eine Kontaktmöglichkeit und lädt keinen PayPal-Code. Ein Launch ohne Onlinezahlungen bleibt möglich.

Artikel 7 der Satzung benennt den Vorsitz als Sprecher und Zeichnungsberechtigten für das Foundation-Konto. Artikel 8 nennt Spenden als Einnahmequelle. Artikel 10 sieht ein von der Foundation bestimmtes Bankkonto, die dort geregelten Zeichnungsbefugnisse sowie die Einzahlung des nach der genehmigten Handkasse verbleibenden Betrags innerhalb von 48 Stunden nach Eingang vor. Alle Einnahmen und Ausgaben sind zu erfassen. Vor einer Zwischenlösung die Einhaltung auch bei Auszahlungssperren, Währungsumrechnung und Wochenenden klären. Aus dem Vorsitz allein ergibt sich keine Genehmigung für ein persönliches PayPal-Konto.

Vor Aktivierung im Konto Empfangsfähigkeit für Spenden im Kontoland, etwaige Einschränkungen, Kontoinhaber und Bevollmächtigung prüfen. Bei Sammlung über Dritte deren Funktion, Weiterleitung, Abrechnung, Gebühren und Erstattungen verbindlich klären und transparent darstellen. Bei Unklarheit auf das offizielle Konto warten.

Die [deutsche PayPal-Nutzungsrichtlinie](https://www.paypal.com/de/legalhub/paypal/acceptableuse-full?locale.x=de_DE) führt das Sammeln von Spenden als gemeinnützige und nicht gewinnorientierte Organisation unter den genehmigungspflichtigen Aktivitäten in Abschnitt 2. Bei einem Konto einer anderen Person die Zulässigkeit der konkreten Konstellation einschließlich Weiterleitung an die nigerianische Organisation mit PayPal klären. Die allgemeine Möglichkeit, Zahlungen zu empfangen, genügt dafür nicht.

In `publication.paypal` für das zugelassene Konto das Land als `accountCountry` und die tatsächliche Rolle als `capacity` in englischer Sprache angeben. `verified` erst nach Prüfung der Identität, Empfangsberechtigung und Anzeige im Checkout auf `true` setzen. `paypalCleared` erst nach Klärung der PayPal-Bedingungen und aller erforderlichen Genehmigungen auf `true` setzen. Diese Felder dokumentieren die manuelle Prüfung. Der Build hat keinen Zugriff auf das PayPal-Konto.

- Bei direkter Zahlung an die Foundation `recipientType` auf `foundation` setzen und den bestätigten öffentlichen Kontonamen in `displayName` eintragen.
- Bei Zahlung über eine beauftragte Person `recipientType` auf `collector` setzen, `displayName` weglassen und den überprüften Namen nur in der Produktionsumgebung als `PAYPAL_RECIPIENT_NAME` hinterlegen. In `transfer` beschreiben, wie und wann die Spenden an die Foundation gelangen, welche Kosten entstehen und wie Erstattungen funktionieren. Diese Angaben sowie der Name werden vor dem Wechsel zu PayPal angezeigt. Die Zustimmung zur Veröffentlichung und die Datenschutzhinweise prüfen.

Für beide Empfängerarten gibt es zwei technische Wege.

- Für den vorläufigen E-Mail-Weg die PayPal-Adresse und die Erlaubnis zur öffentlichen Anzeige bestätigen. Im freigegebenen Objekt `method` auf `email` setzen und `buttonId` weglassen. Die Adresse ausschließlich für die Produktion als `PAYPAL_RECIPIENT_EMAIL` bereitstellen. Sie wird beim freigegebenen Build auf der Spendenseite und im PayPal-Link öffentlich sichtbar. Ohne die geprüfte Konfiguration bleibt der Link deaktiviert.
- Alternativ einen [von PayPal gehosteten Spendenbutton](https://developer.paypal.com/sdk/donate/) verwenden. Dafür das Feld `method` weglassen und die öffentliche 13-stellige Kennung in `buttonId` eintragen.

Die Website akzeptiert keine freie Zahlungs-URL und verspricht keine Steuervergünstigung. Empfängername, Währung, Gebühren, mögliche Wiederholung und Abbruch in der PayPal-Testumgebung prüfen. Vor Freischaltung die Empfängeranzeige direkt bei PayPal abgleichen. Keine echte Zahlung für einen Funktionstest auslösen. Bei Empfängeränderungen den Link deaktivieren und erneut verifizieren.

## Vercel und Spaceship

Für einen vorläufigen Start ist die bestätigte Projektadresse `https://abubakraid.vercel.app` als `SITE_URL` zulässig. Die Prüfung der Pflichtangaben und die abschließende Launch-Freigabe gelten dort ebenfalls. Andere Vercel-Vorschauadressen sind ausgeschlossen. Die nachfolgenden DNS-Schritte ab Punkt 2 können bis zur Einrichtung der eigenen Domain warten.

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
