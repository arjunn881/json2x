import type { ToolId, LocalizedToolDeepContent } from './types';

/**
 * Native German long-form content for /de/tools/* pages.
 * Replaces the English "architecture", deep-dive and use-case blocks.
 * Written for German search phrasing (JSON formatieren, JSON prüfen,
 * JSON in CSV umwandeln, Umlaute in Excel …), not translated line by line.
 * architectureSummary, useCases and h2 render as plain text (no HTML).
 */
export const deToolContent: Record<ToolId, LocalizedToolDeepContent> = {
  formatter: {
    architectureSummary:
      'Kleine Dokumente formatiert JSON2X direkt mit dem browsereigenen JSON.parse(); ab 200 KB übernimmt ein eigener Web Worker das Parsen und Syntax-Highlighting, damit die Oberfläche nicht einfriert. Das Sortieren der Schlüssel ist deterministisch und verändert weder Werte noch Zahlenpräzision. Ihre Daten werden zu keinem Zeitpunkt über das Netzwerk gesendet.',
    useCases: [
      'Eine einzeilige API-Antwort aus curl, Postman oder dem Netzwerk-Tab lesbar machen',
      'Von Hand bearbeitete Konfigurationsdateien vor dem Git-Commit sauber einrücken',
      'Die fehlende Klammer in einem JSON-Dokument finden, das der Linter ablehnt',
      'Einrückung über mehrere Dateien vereinheitlichen, damit Diffs klein bleiben',
      'Einen Webhook-Body mit Zugangsdaten prüfen, ohne ihn an einen fremden Dienst zu schicken'
    ],
    sections: [
      {
        h2: 'Was ändert das Formatieren von JSON eigentlich?',
        html: '<p>Nur bedeutungslose Leerzeichen. Ein Formatter parst das Dokument in einen Wert im Speicher und schreibt ihn mit Zeilenumbrüchen und Einrückung neu aus. Schlüssel, Werte, Reihenfolge und Zahlenpräzision bleiben unverändert, für jeden JSON-Parser ist das Ergebnis also identisch mit dem Original. Deshalb können Sie auch Produktionsdaten bedenkenlos formatieren: Die Bedeutung des Dokuments ändert sich nicht.</p>'
      },
      {
        h2: 'Warum ist ein Formatter auch ein Validator?',
        html: '<p>Weil Formatieren ein erfolgreiches Parsen voraussetzt. Ein Dokument, das sich nicht parsen lässt, kann auch nicht neu geschrieben werden, also prüft jeder Formatter nebenbei die Syntax. JSON2X macht das sichtbar: Schlägt das Parsen fehl, nennt die Meldung Zeile und Spalte des fehlerhaften Tokens statt eines pauschalen „invalid JSON“. Die vier häufigsten Ursachen sind ein Komma nach dem letzten Element (Trailing Comma), einfache statt doppelte Anführungszeichen, Schlüssel ohne Anführungszeichen und ein nicht maskierter Zeilenumbruch in einem String. Eine ausführlichere Diagnose liefert der <a href="/de/tools/json-validator">JSON-Validator</a>.</p>'
      },
      {
        h2: 'Wie groß darf eine Datei sein?',
        html: '<p>Kleine Dokumente werden im Hauptthread verarbeitet, größere in einem Web Worker, sodass der Tab reaktionsfähig bleibt. In der Praxis lassen sich auch mehrere Megabyte große Dokumente formatieren, ohne dass die Oberfläche hängt. Weil alles lokal läuft, bestimmt Ihre CPU das Tempo und nicht ein Upload. Eine 20-MB-Datei ist hier deshalb oft schneller fertig als bei einem serverseitigen Formatter.</p>'
      }
    ]
  },

  validator: {
    architectureSummary:
      'Führt eine strikte Syntaxprüfung nach RFC 8259 in einem einzigen Durchlauf ausschließlich im Browser-Speicher aus und rechnet die Byte-Positionen der Engine-Fehlermeldungen in Zeilen- und Spaltennummern (ab 1) um. Auch bei der Live-Prüfung während der Eingabe entstehen keine HTTP-Anfragen, sodass Produktionsdaten mit API-Schlüsseln oder personenbezogenen Daten lokal bleiben.',
    useCases: [
      'Prüfen, ob eine Konfigurationsdatei parsebar ist, bevor ein Deployment sie liest',
      'Die Zeile finden, die eine CI-Pipeline mit „Unexpected token“ gemeint hat',
      'Eine von Hand geschriebene Test-Fixture vor dem Commit kontrollieren',
      'Sicherstellen, dass ein Webhook-Body gültiges JSON ist und nicht etwa JSON5',
      'Den Unterschied zwischen gültigem JSON und JavaScript-Objektliteralen erklären'
    ],
    sections: [
      {
        h2: 'Was macht JSON ungültig?',
        html: '<p>RFC 8259 ist bewusst klein gehalten, und fast alle Fehler entstehen durch Gewohnheiten aus JavaScript. Ein Komma nach dem letzten Element eines Arrays oder Objekts ist nicht erlaubt. Strings brauchen doppelte Anführungszeichen, <code>\'a\'</code> ist kein JSON-String. Schlüssel müssen ebenfalls in Anführungszeichen stehen: <code>{name: 1}</code> schlägt fehl, <code>{"name": 1}</code> ist gültig. Kommentare gibt es in JSON nicht. <code>NaN</code>, <code>Infinity</code> und <code>undefined</code> sind keine JSON-Werte. Steuerzeichen wie Zeilenumbrüche und Tabs müssen in Strings maskiert werden.</p>'
      },
      {
        h2: 'Ist gültiges JSON auch korrekte Daten?',
        html: '<p>Nein, und diese Verwechslung führt zu echten Ausfällen. Die Syntaxprüfung beweist nur, dass ein Parser die Bytes akzeptiert. Ob <code>email</code> vorhanden ist, ob <code>age</code> eine Zahl statt eines Strings ist oder ob <code>status</code> einen erlaubten Wert hat, sagt sie nicht. Das ist Aufgabe eines Schemas. Prüfen Sie zuerst die Syntax, um Übertragungs- und Kodierungsprobleme auszuschließen, und sichern Sie die Struktur dann mit einem <a href="/de/tools/json-schema-generator">JSON Schema</a> oder einem <a href="/de/tools/json-to-zod">Zod-Schema</a> ab.</p>'
      },
      {
        h2: 'Warum die Fehlerposition wichtiger ist als die Meldung',
        html: '<p>Parser-Meldungen sind oft vage: „Unexpected token } in JSON at position 4471“ hilft bei einer einzeiligen Datei kaum weiter. Mit Zeile und Spalte springen Sie direkt zur Fehlerstelle, korrigieren sie im selben Eingabefeld und prüfen sofort erneut. Bei tief verschachtelten Dokumenten lohnt es sich, zuerst zu <a href="/de/tools/json-formatter">formatieren</a>, damit die gemeldete Zeilennummer einer sichtbaren Stelle entspricht.</p>'
      }
    ]
  },

  minifier: {
    architectureSummary:
      'Parst die Eingabe und schreibt die kleinstmögliche RFC-8259-Darstellung ohne trennende Leerzeichen. Leerzeichen, Tabs und Zeilenumbrüche innerhalb von Strings bleiben bitgenau erhalten, die Bedeutung ändert sich also nicht. Die Byte-Ersparnis vor und nach dem Minifizieren wird ebenfalls nur im Browser-Speicher berechnet.',
    useCases: [
      'Einen Request-Body vor dem Einfügen in einen curl-Befehl oder ein Shell-Skript verkleinern',
      'Konfigurations- oder i18n-Dateien verkleinern, die an den Browser ausgeliefert werden',
      'Daten in ein größenbegrenztes Feld wie eine Umgebungsvariable oder Queue-Nachricht bringen',
      'Byte-Größen vorher und nachher vergleichen, wenn Sie eine API-Antwort optimieren',
      'Eine einzeilige, kanonische Form für Prüfsummen oder Cache-Schlüssel erzeugen'
    ],
    sections: [
      {
        h2: 'Ist minifiziertes JSON verlustfrei?',
        html: '<p>Ja. Leerzeichen außerhalb von Strings haben in JSON keine Bedeutung, ihr Entfernen ändert den geparsten Wert nicht. Leerzeichen <em>innerhalb</em> von Strings sind Daten und bleiben exakt erhalten, ebenso die Reihenfolge der Schlüssel. Wenn Sie minifizieren und danach wieder <a href="/de/tools/json-formatter">formatieren</a>, erhalten Sie ein inhaltlich identisches Dokument. Verloren geht nur Ihre ursprüngliche Einrückung.</p>'
      },
      {
        h2: 'Wie viel kleiner wird JSON?',
        html: '<p>Das hängt fast nur von der Verschachtelungstiefe ab, weil die Einrückung mit der Tiefe wächst. Ein flaches Array kurzer Objekte schrumpft vielleicht um 20 %, eine tief verschachtelte Konfiguration mit vier Leerzeichen Einrückung oft um mehr als die Hälfte. Mit gzip oder Brotli fällt der Gewinn deutlich kleiner aus, denn die Kompression erledigt wiederholte Einrückung ohnehin gut; über die Leitung sparen Sie dann meist nur wenige Prozent. Minifizieren Sie für Größenlimits und Speicherung, nicht als Ersatz für Content-Encoding.</p>'
      },
      {
        h2: 'Sollten Produktions-APIs minifiziertes JSON liefern?',
        html: '<p>Für Maschine-zu-Maschine-Antworten ja: Niemand liest sie, und jedes Byte wird bei jeder Anfrage bezahlt. Bei Endpunkten, die Menschen von Hand debuggen, liefern viele Teams standardmäßig minifiziert und formatiert nur auf Wunsch, etwa über <code>?pretty=1</code>. Halten Sie die eingecheckten Quelldateien in jedem Fall formatiert, damit Diffs lesbar bleiben, und minifizieren Sie im Build-Schritt, statt minifizierte Dateien direkt zu bearbeiten.</p>'
      }
    ]
  },

  diff: {
    architectureSummary:
      'Parst das linke (Original) und das rechte (geänderte) Dokument in zwei Bäume im Speicher, vergleicht Objektschlüssel unabhängig von ihrer Reihenfolge und Typen streng – 8080 ist nicht "8080", und null ist nicht dasselbe wie ein fehlender Schlüssel. Die Unterschiede erscheinen farbig und einklappbar, ganz ohne externen Server.',
    useCases: [
      'Breaking Changes zwischen zwei Versionen einer API-Antwort finden',
      'Herausfinden, welcher Schlüssel sich zwischen funktionierender und fehlerhafter Konfiguration unterscheidet',
      'Prüfen, was ein Migrationsskript an exportierten Datensätzen tatsächlich geändert hat',
      'Eine Snapshot-Fixture mit der echten Ausgabe vergleichen',
      'Konfigurationsabweichungen zwischen Staging und Produktion aufdecken'
    ],
    sections: [
      {
        h2: 'Wie unterscheidet sich ein JSON-Diff von einem Text-Diff?',
        html: '<p>Ein Text-Diff wie <code>git diff</code> arbeitet zeilenweise. Wenn Sie eine Datei neu einrücken, Schlüssel sortieren oder ein Objekt verschieben, gilt jede betroffene Zeile als geändert, obwohl die Daten gleich sind. Ein struktureller Vergleich parst beide Seiten zuerst und vergleicht Werte unter demselben Schlüsselpfad. Formatierung und Schlüsselreihenfolge spielen dann keine Rolle. Sie erhalten eine Liste inhaltlicher Änderungen, etwa: <code>user.address.city</code> wurde von <code>"Berlin"</code> zu <code>"Munich"</code> geändert, statt zweier geänderter Zeilen.</p>'
      },
      {
        h2: 'Wie werden Arrays verglichen?',
        html: '<p>Arrays sind in JSON geordnet und werden daher nach Index verglichen: <code>items[2].price</code> wird mit <code>items[2].price</code> der anderen Seite abgeglichen. Das entspricht der Spezifikation, bedeutet aber, dass ein neues Element am Anfang eines langen Arrays jeden folgenden Index als geändert erscheinen lässt. Sind Ihre Arrays in Wahrheit ungeordnete Mengen von Datensätzen, sortieren Sie sie vorher nach einem stabilen Schlüssel oder vergleichen Sie nur die relevanten Einträge.</p>'
      },
      {
        h2: 'Was zählt als Änderung?',
        html: '<p>Drei Fälle. Ein Schlüssel, der in B vorkommt, aber nicht in A, ist eine Hinzufügung. Ein Schlüssel nur in A ist eine Entfernung. Ein Schlüssel in beiden Seiten mit unterschiedlichem Wert ist eine Änderung, auch wenn sich nur der Typ ändert, etwa <code>"42"</code> zu <code>42</code>. Typänderungen verdienen besondere Aufmerksamkeit, weil sie stark typisierte Clients am ehesten brechen, obwohl der Wert gleich aussieht. Wenn Sie die Struktur nicht nur beobachten, sondern erzwingen wollen, erzeugen Sie aus der korrekten Version ein <a href="/de/tools/json-schema-generator">JSON Schema</a>.</p>'
      }
    ]
  },

  'json-to-csv': {
    architectureSummary:
      'Arbeitet im Browser in zwei Durchläufen: Der erste flacht verschachtelte Objekte zu Pfaden in Punktnotation (z. B. user.name) ab und sammelt die Vereinigung aller Schlüssel als Spalten, auch wenn sich die Zeilen unterscheiden. Der zweite schreibt jede Zelle nach den Quoting-Regeln von RFC 4180 und maskiert Anführungszeichen und Zeilenumbrüche lokal.',
    useCases: [
      'Einen API-Export an Kollegen weitergeben, die mit Excel oder Google Sheets arbeiten',
      'JSON-Datensätze in ein BI-Tool oder einen Datenbank-Import laden, der nur CSV akzeptiert',
      'Eine Pivot-Tabelle über Daten aus einer API-Antwort erstellen',
      'Einen JSON-Auszug als Anhang für einen Finanz- oder Betriebsbericht aufbereiten',
      'Einen JSON-Logexport so umwandeln, dass Sie ihn von Hand filtern und sortieren können'
    ],
    sections: [
      {
        h2: 'Was passiert mit verschachtelten Objekten?',
        html: '<p>Sie werden abgeflacht. CSV kennt nur Zeilen und Spalten, also wird ein verschachteltes Objekt zu zusätzlichen Spalten: <code>{"user":{"name":"Ada"}}</code> ergibt die Spalte <code>user.name</code>. Durch die Punktnotation bleibt der ursprüngliche Pfad erhalten, die Umwandlung ist also umkehrbar: Mit <a href="/de/tools/csv-to-json">CSV in JSON</a> lässt sich die Verschachtelung wiederherstellen. Arrays innerhalb einer Zeile haben keine natürliche Spaltendarstellung und landen als JSON-String in einer einzelnen Zelle.</p>'
      },
      {
        h2: 'Was, wenn Objekte unterschiedliche Schlüssel haben?',
        html: '<p>Die Kopfzeile ist die Vereinigung aller Schlüssel, nicht die Schlüssel des ersten Objekts. Fehlt einem Datensatz eine Spalte, bleibt das Feld dort einfach leer. Bei echten API-Daten mit vielen optionalen Feldern ist das entscheidend: Ein Konverter, der nur die erste Zeile auswertet, verliert stillschweigend Spalten. Wenn Sie vorher sehen möchten, welchen Datensätzen welche Felder fehlen, öffnen Sie das Dokument zuerst im <a href="/de/tools/json-tree-viewer">JSON-Viewer</a>.</p>'
      },
      {
        h2: 'Öffnet Excel die CSV mit korrekten Umlauten?',
        html: '<p>Die Ausgabe folgt RFC 4180: Felder mit Komma, Anführungszeichen oder Zeilenumbruch werden in doppelte Anführungszeichen gesetzt, enthaltene Anführungszeichen verdoppelt. Kodiert wird in UTF-8. Bei Excel sollten Sie zwei Dinge wissen. Manche Excel-Versionen erkennen UTF-8 nur mit Byte-Order-Mark, sodass Umlaute wie ä, ö und ü beim Doppelklick zerstört erscheinen können. Importieren Sie die Datei dann über „Daten“ → „Aus Text/CSV“ und wählen Sie UTF-8. Außerdem wandelt das deutsche Excel Werte, die wie Datumsangaben oder lange Zahlen aussehen, automatisch um und erwartet oft Semikolon als Trennzeichen. Importieren Sie IDs wie <code>00123</code> deshalb als Text.</p>'
      }
    ]
  },

  'csv-to-json': {
    architectureSummary:
      'Ein Zustandsautomat nach RFC 4180 zerlegt die Datei, sodass Zeilenumbrüche und maskierte Anführungszeichen innerhalb von Zellen erhalten bleiben – anders als bei einem naiven Split an jedem Zeilenumbruch. Komma, Semikolon, Tab oder Pipe werden als Trennzeichen automatisch erkannt, Zahlen, Booleans und null lokal umgewandelt. Auch Tabellen mit Kundendaten verlassen den Browser nicht.',
    useCases: [
      'Eine Excel-Tabelle aus der Fachabteilung in eine Seed-Datei oder Test-Fixture umwandeln',
      'Massendaten für eine API vorbereiten, die ein JSON-Array erwartet',
      'Exportierte Analyse- oder CRM-Daten in eine JavaScript-Anwendung laden',
      'Einen CSV-Datenbankexport in Dokumente für eine NoSQL-Datenbank umwandeln',
      'Eine breite CSV schnell verstehen, indem Sie einzelne Datensätze als JSON ansehen'
    ],
    sections: [
      {
        h2: 'Wie funktioniert die Typerkennung?',
        html: '<p>CSV kennt keine Typen, jedes Feld ist Text. Der Parser prüft deshalb jeden Wert: Was sich sauber als Zahl lesen lässt, wird zur JSON-Zahl, <code>true</code> und <code>false</code> werden zu Booleans, ein leeres Feld je nach Einstellung zu <code>null</code> oder einem leeren String. Alles andere bleibt ein String. Vorsicht bei Kennungen aus Ziffern wie Postleitzahlen oder Bestellnummern mit führender Null: Als Zahl verlieren sie die führenden Nullen. Lassen Sie solche Spalten als Text, wenn die Nullen wichtig sind.</p>'
      },
      {
        h2: 'Werden Anführungszeichen und Kommas in Feldern korrekt behandelt?',
        html: '<p>Ja. Der Parser setzt die Quoting-Regeln von RFC 4180 um, statt einfach am Trennzeichen zu teilen. <code>"Schmidt, Ada"</code> bleibt ein einzelner Wert, ein verdoppeltes Anführungszeichen (<code>""</code>) im Feld wird zu einem, und ein Zeilenumbruch in Anführungszeichen beendet die Zeile nicht. Auch Exporte aus Excel und Google Sheets folgen diesen Regeln, weshalb ein naiver Split so oft unbemerkt verschobene Spalten erzeugt.</p>'
      },
      {
        h2: 'Lassen sich verschachtelte Objekte aus CSV wiederherstellen?',
        html: '<p>Wenn Ihre Spaltenköpfe Punktnotation verwenden, etwa <code>user.name</code> und <code>user.email</code>, lässt sich die Pfadstruktur wiederherstellen. Zusammen mit <a href="/de/tools/json-to-csv">JSON in CSV</a> ist der Hin- und Rückweg für verschachtelte Objekte damit verlustfrei. Flache Spaltenköpfe ergeben flache Objekte, was für eine Seed-Datei meist genau richtig ist. Sobald Sie das JSON haben, können Sie daraus ein <a href="/de/tools/typescript-generator">TypeScript-Interface</a> erzeugen und Daten aus einer Tabelle zur Compile-Zeit prüfen lassen.</p>'
      }
    ]
  },

  'json-to-yaml': {
    architectureSummary:
      'Erzeugt deterministisches YAML 1.2 direkt im Browser und setzt reservierte Wörter bewusst in Anführungszeichen, um die Boolean-Falle von YAML 1.1 zu vermeiden (das bekannte Norwegen-Problem mit "NO" und "yes"). Die Umwandlung funktioniert in beide Richtungen, JSON → YAML und YAML → JSON, sodass Kubernetes-Konfigurationen und Secrets keinen externen Server erreichen.',
    useCases: [
      'Eine JSON-Konfiguration in ein Kubernetes-Manifest oder eine Helm-values-Datei umwandeln',
      'docker-compose- oder CI-Konfigurationen zwischen JSON und YAML übertragen',
      'Eine lange JSON-Konfiguration mit Kommentaren versehen – YAML erlaubt das, JSON nicht',
      'Ein OpenAPI-Dokument lesbar machen, das ein Tool als JSON ausgegeben hat',
      'YAML zurück in JSON wandeln, damit ein Programm, das nur JSON versteht, es lesen kann'
    ],
    sections: [
      {
        h2: 'Warum YAML für Konfigurationen beliebt ist',
        html: '<p>Aus drei Gründen, und alle betreffen Menschen, nicht Maschinen. YAML erlaubt Kommentare, Sie können also festhalten, warum ein Wert so gesetzt ist – die meistgewünschte Funktion, die JSON nie bekommen wird. Einrückung statt Klammern bedeutet weniger Klammerfehler in langen Dateien und sauberere Git-Diffs, weil ein neuer Schlüssel nur eine Zeile berührt und nicht auch das Komma der vorherigen. Und mehrzeilige Strings lassen sich mit <code>|</code> wörtlich schreiben, was bei eingebetteten Skripten und Zertifikaten hilft.</p>'
      },
      {
        h2: 'Was bei der Umwandlung schiefgehen kann',
        html: '<p>YAML ist großzügiger, das Risiko liegt daher in der Richtung YAML → JSON und bei späteren Handänderungen. YAML-1.1-Parser lesen <code>yes</code>, <code>no</code>, <code>on</code> und <code>off</code> ohne Anführungszeichen als Booleans – der klassische Fehler, bei dem der Ländercode <code>NO</code> zu <code>false</code> wird. Versionsnummern wie <code>1.10</code> werden zur Zahl 1.1 und verlieren die Null. Tabs sind als Einrückung nicht erlaubt. Setzen Sie Werte, deren Typ wichtig ist, in Anführungszeichen, dann bleibt der Hin- und Rückweg zuverlässig.</p>'
      },
      {
        h2: 'Ist die Umwandlung verlustfrei?',
        html: '<p>JSON → YAML ist verlustfrei, weil YAML alles ausdrücken kann, was JSON kann. YAML → JSON verliert etwas Wichtiges: Kommentare, denn JSON hat keinen Platz dafür. Anker und Aliase werden zu duplizierten Werten aufgelöst, und Funktionen ohne JSON-Gegenstück, etwa mehrere Dokumente in einem Stream oder explizite Typ-Tags, gehen verloren. Pflegen Sie das YAML als maßgebliche Quelle und behandeln Sie das JSON als generierte Ausgabe.</p>'
      }
    ]
  },

  'json-to-xml': {
    architectureSummary:
      'Wandelt JSON-Objekte in wohlgeformte XML-1.0-Dokumente um, umschließt Arrays auf oberster Ebene automatisch mit einem <root>-Element und maskiert Zeichen wie & und < als Entitäten. Die Rückrichtung XML → JSON nutzt den browsereigenen DOMParser, ohne Daten zu übertragen.',
    useCases: [
      'Aus einem JSON-basierten Dienst einen SOAP- oder Legacy-Endpunkt aufrufen',
      'Ein RSS- oder Sitemap-Fragment aus JSON-Daten erzeugen',
      'XML für Austauschformate aus Banken, Gesundheitswesen oder Behörden erstellen',
      'Eine XML-API-Antwort in JSON umwandeln, das Ihr Frontend direkt nutzen kann',
      'Eine XML-Konfiguration als JSON ansehen, weil die Verschachtelung so leichter lesbar ist'
    ],
    sections: [
      {
        h2: 'Warum ist ein Wurzelelement nötig?',
        html: '<p>Weil sich die beiden Datenmodelle unterscheiden. Ein JSON-Dokument darf auf oberster Ebene ein Array, ein String oder eine Zahl sein; ein wohlgeformtes XML-Dokument braucht genau ein Wurzelelement, das alles umschließt. <code>[1,2,3]</code> lässt sich daher nicht ohne zusätzliches Element als XML darstellen – deshalb ist der Name der Wurzel einstellbar. Umgekehrt verwirft die Umwandlung XML → JSON dieses Element meist, für einen Hin- und Rückweg müssen Sie den Namen also erneut angeben.</p>'
      },
      {
        h2: 'Wie werden Arrays dargestellt?',
        html: '<p>Als wiederholte Geschwisterelemente: <code>{"item":[1,2]}</code> wird zu <code>&lt;item&gt;1&lt;/item&gt;&lt;item&gt;2&lt;/item&gt;</code>, denn XML hat keine eigene Syntax für Listen. Das ist üblich, aber in der Rückrichtung mehrdeutig: Ein einzelnes <code>&lt;item&gt;</code> lässt sich nicht von einem Array mit einem Element unterscheiden. Braucht die nachgelagerte Verarbeitung ein Array, normalisieren Sie es nach der Umwandlung ausdrücklich.</p>'
      },
      {
        h2: 'Was ist mit Attributen und Typen?',
        html: '<p>JSON kennt keine Attribute, Schlüssel werden daher standardmäßig zu Kindelementen; für ausgewählte Schlüssel ist eine Attributzuordnung möglich. Verloren gehen außerdem Typen: XML-Text ist untypisiert, die Zahl <code>42</code>, der Boolean <code>true</code> und die Strings <code>"42"</code> und <code>"true"</code> sehen identisch aus. Die Rückumwandlung muss also raten. Müssen Typen erhalten bleiben, kombinieren Sie das XML mit einer XSD oder behalten Sie JSON als maßgebliches Format und nutzen XML nur für den Transport.</p>'
      }
    ]
  },

  'json-to-toml': {
    architectureSummary:
      'Schreibt gemäß den Geltungsregeln von TOML v1.0.0 zuerst einfache Schlüssel-Wert-Paare und erst danach verschachtelte [section]-Überschriften, sodass Unterschlüssel nie in die äußere Tabelle rutschen. Alles läuft im Browser-Tab; sensible Cargo.toml-, pyproject.toml- oder Wrangler-Konfigurationen werden nicht übertragen.',
    useCases: [
      'Einen JSON-Block mit Einstellungen in eine Rust-Cargo.toml übernehmen',
      'Python-Projektdaten für Poetry, Hatch oder Ruff in die pyproject.toml verschieben',
      'Eine Hugo-, Netlify- oder Zola-Konfiguration aus vorhandenem JSON erstellen',
      'Eine JSON-Konfiguration nach TOML migrieren, um Kommentare schreiben zu können',
      'Einstellungen in einem Format dokumentieren, das auch Nicht-Entwickler sicher bearbeiten'
    ],
    sections: [
      {
        h2: 'Wie werden verschachtelte Objekte zu Tabellen?',
        html: '<p>Jede Verschachtelungsebene wird zu einer Tabellenüberschrift mit Punkten: <code>{"tool":{"ruff":{"line-length":100}}}</code> ergibt <code>[tool.ruff]</code> gefolgt von <code>line-length = 100</code>. Arrays von Objekten nutzen die Form mit doppelten Klammern, <code>{"bin":[{"name":"a"},{"name":"b"}]}</code> wird also zu zwei <code>[[bin]]</code>-Blöcken. Deshalb liest sich TOML für Konfigurationen gut und für Massendaten schlecht: Es ist für wenige benannte Abschnitte gemacht, nicht für tausend gleichförmige Datensätze.</p>'
      },
      {
        h2: 'Worin unterscheidet sich TOML von JSON?',
        html: '<p>TOML hat mehr Skalartypen – Datum, Uhrzeit und Datum mit Zeitzonenversatz sind eingebaut, Ganzzahlen und Gleitkommazahlen eigene Typen – und erlaubt Kommentare. In einem Punkt ist es strenger: Eine Tabelle darf nicht zweimal definiert werden, doppelte Schlüssel, die ein toleranter JSON-Parser einfach überschreiben würde, sind ein Fehler. Außerdem hat die Reihenfolge keine Bedeutung, Werkzeuge dürfen Abschnitte beim Neuschreiben also umsortieren.</p>'
      },
      {
        h2: 'Was lässt sich nicht sauber umwandeln?',
        html: '<p>Zwei Dinge. <code>null</code> gibt es in TOML nicht; üblich ist, den Schlüssel ganz wegzulassen, wodurch ein JSON-Dokument, das explizite Nullwerte nutzt, diese Unterscheidung verliert. Und ein JSON-Array auf oberster Ebene kann kein TOML-Dokument sein, denn ein TOML-Dokument ist immer eine Tabelle – packen Sie es zuerst unter einen benannten Schlüssel. Tief verschachtelte oder uneinheitliche Strukturen lassen sich zwar umwandeln, ergeben aber eine Flut von Überschriften. Dann ist <a href="/de/tools/json-to-yaml">YAML</a> meist das bessere Ziel.</p>'
      }
    ]
  },

  'json-to-sql': {
    architectureSummary:
      'Prüft jede Zeile des JSON-Arrays und erweitert Spaltentypen vorsichtig (INTEGER, NUMERIC, BOOLEAN, ISO-TIMESTAMP, TEXT/VARCHAR). In den INSERT-INTO-Anweisungen werden einfache Anführungszeichen durch Verdoppeln maskiert. Die Verarbeitung findet nur im Browser-Speicher statt.',
    useCases: [
      'Einen API-Export für Ad-hoc-Analysen in PostgreSQL laden',
      'Eine Entwicklungs- oder Testdatenbank aus einer JSON-Fixture befüllen',
      'Einen ersten Entwurf einer Tabellendefinition (CREATE TABLE) aus Beispieldaten erstellen',
      'Dokumente aus einer NoSQL-Datenbank in eine relationale Datenbank migrieren',
      'Aus JSON-Daten von Kollegen ein wiederholbar ausführbares SQL-Skript erzeugen'
    ],
    sections: [
      {
        h2: 'Wie werden Spaltentypen abgeleitet?',
        html: '<p>Anhand aller Zeilen, nicht nur der ersten. Immer ganzzahlige Werte werden zu <code>INTEGER</code>, Werte mit Nachkommastellen zu einem numerischen Typ, Booleans zu <code>BOOLEAN</code> (in MySQL <code>TINYINT(1)</code>) und Strings im ISO-8601-Format zu <code>TIMESTAMP</code>. Alles andere wird <code>TEXT</code> oder <code>VARCHAR</code>. Ein Schlüssel, der mal eine Zahl und mal einen String enthält, wird zu Text erweitert. Das ist Absicht: Nur so wird beim INSERT kein Datensatz abgelehnt.</p>'
      },
      {
        h2: 'Was passiert mit verschachtelten Objekten und Arrays?',
        html: '<p>Für sie gibt es keinen Skalartyp, sie werden daher als JSON-Text in einer Spalte gespeichert. Unter PostgreSQL bietet es sich an, diese Spalte auf <code>jsonb</code> umzustellen – dann stehen Indizes und Operatoren für die verschachtelten Daten bereit; MySQL ab 5.7 und SQLite haben vergleichbare JSON-Funktionen. Ist das verschachtelte Array eigentlich eine Beziehung, gehört es in eine zweite Tabelle mit Fremdschlüssel. Dafür modelliert die Ausgabe von <a href="/de/tools/json-to-prisma">Prisma</a> oder <a href="/de/tools/json-to-drizzle">Drizzle</a> die Daten besser als flaches DDL.</p>'
      },
      {
        h2: 'Kann ich das generierte SQL direkt ausführen?',
        html: '<p>String-Literale werden maskiert, das Skript ist also kein Einfallstor für SQL-Injection durch Ihre eingefügten Daten. Behandeln Sie das DDL trotzdem als Entwurf. Abgeleitete Typen haben keine Längenbegrenzung, keine <code>NOT NULL</code>-Constraints, keine Indizes und keinen Primärschlüssel außer einem offensichtlichen <code>id</code>. Eine Spalte, die aus tausend Beispielzeilen als <code>INTEGER</code> erkannt wurde, braucht in Produktion vielleicht <code>BIGINT</code>. Prüfen Sie das Skript und führen Sie es zuerst gegen eine Testdatenbank aus.</p>'
      }
    ]
  },

  'json-converter': {
    architectureSummary:
      'Parst Ihr JSON ein einziges Mal in einen gemeinsamen Typgraphen und erzeugt daraus im Browser sieben Ausgaben: TypeScript, Zod, Mongoose, SQL, JSON Schema (Draft-07), OpenAPI 3.0 und Mock-Daten. Beim Wechsel zwischen den Formaten werden keine vertraulichen Daten erneut übertragen.',
    useCases: [
      'Aus einer einzigen Beispielantwort einen typisierten API-Client aufsetzen',
      'Typen und Laufzeitvalidierung für dieselben Daten in einem Schritt erzeugen',
      'Ein OpenAPI-Schema für einen undokumentierten Endpunkt entwerfen',
      'Vergleichen, wie dieselben Daten als JSON Schema, Zod-Schema und SQL-DDL aussehen',
      'Test-Mockdaten erzeugen, die exakt wie die echte Antwort aufgebaut sind'
    ],
    sections: [
      {
        h2: 'Welche Ausgabe wofür?',
        html: '<p>Sie beantworten unterschiedliche Fragen. <strong>TypeScript</strong> liefert Typsicherheit zur Compile-Zeit und Autovervollständigung, verschwindet aber zur Laufzeit. <strong>Zod</strong> prüft die Daten an der Grenze und leitet den TypeScript-Typ aus derselben Deklaration ab – die bessere Wahl für alles, was über das Netzwerk kommt. <strong>JSON Schema</strong> ist der sprachunabhängige Vertrag zum Veröffentlichen und Teilen, <strong>OpenAPI</strong> derselbe Vertrag eingebettet in eine API-Dokumentation. <strong>Mongoose</strong> und <strong>SQL</strong> sind Persistenzmodelle, <strong>Mock-Daten</strong> schließen den Kreis für Tests.</p>'
      },
      {
        h2: 'Wie gut ist die Ableitung aus einem einzigen Beispiel?',
        html: '<p>Ein guter erster Entwurf, aber keine endgültige Antwort, denn ein Beispiel zeigt nicht, was variiert. Ein Feld, das im Beispiel <code>null</code> ist, hat einen unbekannten Typ. Ein Feld, das fehlt, fehlt auch in der Ausgabe. Ein Array mit nur einem Element wirkt einheitlich, auch wenn die echten Daten gemischt sind. Und ein String mit Ziffern bleibt ein String, auch wenn die API manchmal eine Zahl liefert. Fügen Sie den unordentlichsten realistischen Datensatz ein, den Sie finden, und erweitern Sie die Typen dort von Hand, wo die API lockerer ist.</p>'
      },
      {
        h2: 'Warum generieren statt von Hand schreiben?',
        html: '<p>Weil beim Abtippen die Fehler entstehen. Wer eine Antwort mit vierzig Schlüsseln von Hand in ein Interface überträgt, produziert zuverlässig einen Tippfehler, ein falsch gesetztes optionales Feld oder ein Feld, das stillschweigend <code>any</code> wird – und der Compiler kann einen Typ, der nur nicht zur Realität passt, nicht erkennen. Aus den echten Daten generierte Typen stimmen per Konstruktion mit den Daten überein. Betrachten Sie die Ausgabe als Ausgangspunkt, den Sie prüfen, und committen Sie sie nicht ungelesen.</p>'
      }
    ]
  },

  'json-to-ts': {
    architectureSummary:
      'Durchläuft das geparste JSON im Browser-Speicher in Tiefensuche und zieht verschachtelte Objekte als benannte interface- oder type-Deklarationen in PascalCase heraus, in der Reihenfolge ihrer Abhängigkeiten. Optionale Schlüssel (?) werden aus uneinheitlichen Arrays abgeleitet, reservierte Schlüsselnamen bleiben in Anführungszeichen. Es wird kein externer Server verwendet.',
    useCases: [
      'Eine Drittanbieter-API typisieren, die keine TypeScript-Definitionen mitliefert',
      'Typen für einen Webhook-Payload erstellen, von dem Sie nur ein Beispiel haben',
      'any in einer bestehenden Codebasis durch einen aus echten Daten abgeleiteten Typ ersetzen',
      'Props-Typen aus einer JSON-Fixture für Tests erzeugen',
      'Die Antwort eines internen Endpunkts dokumentieren, indem Sie ihren Typ ins Repository legen'
    ],
    sections: [
      {
        h2: 'Wie werden verschachtelte Objekte und Arrays typisiert?',
        html: '<p>Jedes verschachtelte Objekt wird zu einem eigenen benannten Interface statt zu einem Inline-Literal, damit die Ausgabe lesbar und die Teiltypen wiederverwendbar bleiben. Arrays werden über ihre Elemente typisiert: ein Array von Zahlen wird <code>number[]</code>, ein Array von Objekten <code>Item[]</code> mit separat deklariertem <code>Item</code>, und ein Array mit gemischten Elementen ein Union-Typ. Ein leeres Array lässt sich nicht ableiten und wird zu <code>unknown[]</code> – die ehrliche Antwort, denn <code>any[]</code> würde die Prüfung stillschweigend abschalten.</p>'
      },
      {
        h2: 'Woran erkennt der Generator optionale Felder?',
        html: '<p>Am Vergleich von Objekten an derselben Position. Fügen Sie ein Array von Datensätzen ein und taucht ein Schlüssel nur in einigen davon auf, erhält er ein <code>?</code>. Aus einem einzelnen Objekt lässt sich nichts als optional ableiten, denn jeder vorhandene Schlüssel ist eben vorhanden. Das ist der Hauptgrund, eine Liste statt eines einzelnen Datensatzes einzufügen: Die Unterschiede in Ihrem Beispiel sind der einzige Hinweis darauf, welche Felder die API tatsächlich garantiert.</p>'
      },
      {
        h2: 'Wo liegen die Grenzen generierter Typen?',
        html: '<p>TypeScript-Typen verschwinden beim Kompilieren, ein generiertes Interface ist also eine Behauptung über die Daten, keine Prüfung. Ändert sich die API, kompiliert Ihr Code weiter und scheitert erst zur Laufzeit. Die häufigste Lücke sind Nullwerte: Ein Feld, das im Beispiel <code>null</code> ist, wird als <code>null</code> typisiert, und ein Feld, das im Beispiel nie null ist, gilt als nicht-nullbar, auch wenn die API das anders sieht. Für alles, was über das Netzwerk kommt, erzeugen Sie zusätzlich ein <a href="/de/tools/json-to-zod">Zod-Schema</a> und leiten den Typ daraus ab, damit Prüfung und Typ nicht auseinanderlaufen.</p>'
      }
    ]
  },

  'json-to-code': {
    architectureSummary:
      'Erzeugt aus geparstem JSON im Browser idiomatische, stark typisierte Strukturen: exportierte Go-Structs mit json-Tags, Rust-Structs mit #[derive(Serialize, Deserialize)] und Option<T> sowie Pydantic-BaseModel-Klassen mit Type Hints für Python. Daten verlassen dabei nicht Ihren Rechner.',
    useCases: [
      'Eine Drittanbieter-API-Antwort in einem Go-Service unmarshallen',
      'Eine Konfiguration oder einen Payload mit Serde in einem Rust-Programm deserialisieren',
      'Einen eingehenden Request-Body in einer FastAPI-Route mit Pydantic validieren',
      'Die Typen eines TypeScript-Clients auf ein Backend in einer anderen Sprache übertragen',
      'Fixture-Typen für Integrationstests gegen eine externe API erzeugen'
    ],
    sections: [
      {
        h2: 'Wie werden JSON-Schlüssel an Sprachkonventionen angepasst?',
        html: '<p>Namen werden umgewandelt, der Originalschlüssel bleibt in einem Attribut erhalten. Aus dem JSON-Schlüssel <code>created_at</code> wird in Go das exportierte Feld CreatedAt mit dem Tag <code>json:"created_at"</code>, in Rust bei Bedarf <code>created_at</code> mit <code>#[serde(rename = "created_at")]</code> und in Python direkt <code>created_at</code>. Das ist wichtig, weil Go nur exportierte (großgeschriebene) Felder serialisiert. Ohne Tags erzeugt ein Struct stillschweigend <code>CreatedAt</code> und passt nicht mehr zur API.</p>'
      },
      {
        h2: 'Wie wird null in den einzelnen Sprachen behandelt?',
        html: '<p>Jede Sprache drückt „möglicherweise nicht vorhanden“ anders aus, und Fehler hier sind die übliche Ursache für Laufzeit-Panics. Go hat keinen Optional-Typ, ein nullbares Feld braucht daher einen Pointer (<code>*string</code>), um „fehlt“ von „leer“ zu unterscheiden – sonst wird ein fehlender String stillschweigend zu <code>""</code>. Rust macht es mit <code>Option&lt;T&gt;</code> explizit, und Serde meldet einen Fehler, wenn ein nicht optionales Feld fehlt. Pydantic nutzt <code>str | None = None</code>. Der Generator markiert, was er sieht; Felder, die die API weglassen kann, die im Beispiel aber vorhanden sind, müssen Sie von Hand erweitern.</p>'
      },
      {
        h2: 'Was ist mit Zahlen und Datumswerten?',
        html: '<p>JSON hat nur einen Zahlentyp, die Ableitung rät also anhand des Beispiels: Ganze Zahlen werden <code>int64</code>/<code>i64</code>/<code>int</code>, Zahlen mit Nachkommastellen <code>float64</code>/<code>f64</code>/<code>float</code>. Ein Feld, das im Beispiel ganzzahlig, in Produktion aber gelegentlich gebrochen ist, lässt sich dann nicht deserialisieren; erweitern Sie es bewusst. Datumswerte kommen als ISO-8601-Strings ohne Typkennzeichnung: Go kann sie in <code>time.Time</code> dekodieren, Rust braucht <code>chrono</code> mit Serde-Feature, und Pydantic wandelt Strings automatisch in <code>datetime</code> um.</p>'
      }
    ]
  },

  schema: {
    architectureSummary:
      'Durchläuft Beispiel-JSON rekursiv im Browser und erzeugt daraus ein Schema mit Draft-07-$schema: type, required-Arrays, items für Arrays und optionale examples-Annotationen. Ihre Beispiel-API-Daten verlassen dabei nicht Ihren Rechner.',
    useCases: [
      'Einen Vertrag für einen API-Endpunkt veröffentlichen, der bisher keinen hat',
      'Konfigurationsdateien in der CI prüfen, bevor ein Deployment sie liest',
      'Request-Body-Validierung in Express-, Fastify- oder FastAPI-Routen ergänzen',
      'Autovervollständigung und Inline-Fehler für eine Konfigurationsdatei in VS Code aktivieren',
      'Einem Client-Team ein Schema als Dokumentation übergeben'
    ],
    sections: [
      {
        h2: 'Was lässt sich ableiten, was nicht?',
        html: '<p>Die Ableitung sieht Struktur, keine Absicht. Sie erkennt, dass <code>status</code> ein String ist, weiß aber nicht, dass nur <code>active</code> und <code>archived</code> erlaubt sind – dafür braucht es ein <code>enum</code>. Sie erkennt, dass <code>age</code> eine Ganzzahl ist, aber nicht, dass sie zwischen 0 und 130 liegen muss. Sie erkennt ein String-Array bei <code>tags</code>, aber nicht, dass es nicht leer und eindeutig sein muss. Nutzen Sie das generierte Schema als strukturelles Gerüst und ergänzen Sie die fachlichen Regeln selbst. Die wertvollste manuelle Ergänzung ist meist <code>"additionalProperties": false</code>, damit Tippfehler in Konfigurationsschlüsseln zu Fehlern werden.</p>'
      },
      {
        h2: 'Wie wird required bestimmt?',
        html: '<p>Über das Vorkommen in Ihrem Beispiel. Bei einem einzelnen Objekt ist jeder Schlüssel vorhanden und damit Pflicht – fast immer zu streng. Bei einem Array von Datensätzen gelten nur Schlüssel als Pflicht, die in allen vorkommen, und das passt meistens. Genau deshalb sollten Sie mehrere Datensätze einfügen: Es ist der einzige Hinweis des Generators auf optionale Felder, und ein zu strenges <code>required</code> lehnt gültigen Produktionsverkehr ab.</p>'
      },
      {
        h2: 'Welchen Draft sollte ich verwenden?',
        html: '<p>Draft-07, wenn Sie die breiteste Unterstützung durch Bibliotheken und Werkzeuge wollen – die meisten Validatoren, Editoren und API-Frameworks verarbeiten ihn ohne Konfiguration. 2020-12 ist die aktuelle Spezifikation und die richtige Wahl für neue Projekte, besonders wenn Sie <code>prefixItems</code> für Tupel oder den überarbeiteten <code>$dynamicRef</code>-Mechanismus brauchen. Für ein einfaches Objektschema ist der Unterschied gering, ob Ihr Validator ihn unterstützt, dagegen nicht. Prüfen Sie also Ihre Bibliothek, bevor Sie wechseln.</p>'
      }
    ]
  },

  'json-mock-generator': {
    architectureSummary:
      'Erzeugt realistische Testdaten für Nutzer, Produkte, Bestellungen und Zahlungen ausschließlich mit JavaScript im Browser – aus kuratierten Wortlisten, UUID-v4-Generatoren sowie begrenzten Zahlen- und ISO-Datumsbereichen. Es fließen keine echten Kundendaten ein und es gibt keine externen Datenquellen.',
    useCases: [
      'Listen, Tabellen oder Dashboards im Frontend bauen, bevor der Backend-Endpunkt existiert',
      'Eine Oberfläche mit genug Zeilen füllen, um Paginierungs- und Layoutprobleme zu sehen',
      'Eine lokale Entwicklungsdatenbank befüllen',
      'Fixtures für Unit- und Integrationstests erstellen, ohne Produktionsdaten anzufassen',
      'Einen Demo-Datensatz für Screenshots oder Präsentationen erstellen'
    ],
    sections: [
      {
        h2: 'Warum Fixtures nicht einfach von Hand schreiben?',
        html: '<p>Weil handgeschriebene Fixtures unrealistisch ordentlich sind, und ordentliche Daten verstecken Fehler. Drei Datensätze namens „Test User“ zeigen nie, dass Ihr Layout bei langen Namen bricht, dass die Sortierung bei gleichen Werten instabil ist oder dass die Tabelle eine Paginierung braucht. Generierte Daten variieren in Länge, Reihenfolge und Verteilung und bringen diese Probleme ans Licht, während Sie noch entwickeln. Außerdem entfällt die Versuchung, einen echten Datensatz – und damit echte Kundendaten – ins Repository zu kopieren.</p>'
      },
      {
        h2: 'Kann ich generierte Daten bedenkenlos committen?',
        html: '<p>Ja, und genau darum geht es. Alle Werte sind synthetisch, über ein öffentliches Repository, ein CI-Log oder einen Bugreport können also keine personenbezogenen Daten abfließen. Das typische Gegenbeispiel: Ein Produktionsexport wird von Hand anonymisiert, ein Feld übersehen und eine echte E-Mail-Adresse committet – ein klassisches DSGVO-Problem. Mit generierten Daten entfällt dieses Risiko. Halten Sie Fixtures klein genug für ein Review und erzeugen Sie sie neu, wenn sich die Struktur ändert, statt sie zu bearbeiten.</p>'
      },
      {
        h2: 'Wie mocke ich eine Struktur, die keine Vorlage abdeckt?',
        html: '<p>Arbeiten Sie rückwärts vom echten Payload. Erzeugen Sie aus einer echten Antwort ein <a href="/de/tools/json-schema-generator">JSON Schema</a> oder ein <a href="/de/tools/json-to-zod">Zod-Schema</a> und nutzen Sie es als Definition der benötigten Struktur. Generieren Sie dann Datensätze mit der ähnlichsten Vorlage und formen Sie sie um, oder schreiben Sie ein Beispiel von Hand und vervielfältigen Sie es. Der Bezug auf ein generiertes Schema hält den Mock synchron mit der API; ein handgeschriebener Mock weicht ab, sobald ein Feld hinzukommt.</p>'
      }
    ]
  },

  'json-to-zod': {
    architectureSummary:
      'Wandelt geparstes JSON im Browser in strikte z.object()-Bäume um, erkennt String-Werte per Muster und ergänzt z.string().email(), .url(), .uuid() und .datetime(). Optional wird export type T = z.infer<typeof schema> mit ausgegeben. Es werden keine Daten hochgeladen.',
    useCases: [
      'Eine Drittanbieter-API-Antwort an der fetch-Grenze validieren, statt ihr zu vertrauen',
      'Request-Bodies in tRPC, Next.js Route Handlern oder Express-Endpunkten prüfen',
      'Umgebungsvariablen beim Start der Anwendung parsen und typisieren',
      'Formulareingaben mit React Hook Form oder einem ähnlichen Resolver validieren',
      'Ein handgeschriebenes Interface durch ein Schema ersetzen, das auch zur Laufzeit prüft'
    ],
    sections: [
      {
        h2: 'Warum Zod statt eines TypeScript-Interfaces?',
        html: '<p>Weil ein Interface nur eine Behauptung zur Compile-Zeit ist. Ändert eine API ein Feld von Zahl auf String, kompiliert Ihr Code weiter und scheitert irgendwo weit entfernt von der Ursache. Ein Zod-Schema prüft die tatsächlichen Daten an der Grenze und schlägt sofort mit dem Pfad zum fehlerhaften Feld fehl. Entscheidend: <code>z.infer</code> leitet den statischen Typ aus dem Schema ab, es gibt also genau eine Deklaration, und Sie können nicht den Validator anpassen und den Typ vergessen. Brauchen Sie nur den Typ, nutzen Sie den <a href="/de/tools/typescript-generator">TypeScript-Generator</a>.</p>'
      },
      {
        h2: 'parse oder safeParse?',
        html: '<p><code>parse</code> wirft bei einem Fehler einen <code>ZodError</code> – passend für den Anwendungsstart und überall, wo ein ungültiger Wert alles anhalten soll, etwa bei Umgebungsvariablen. <code>safeParse</code> liefert ein unterscheidbares Ergebnis (<code>{ success, data | error }</code>) und wirft nie; das passt besser zu Request-Handlern und fetch-Wrappern, in denen Sie ein 400 zurückgeben statt abzustürzen. Beide liefern dieselben feldgenauen Fehlerpfade, nur der Kontrollfluss unterscheidet sich.</p>'
      },
      {
        h2: 'Was sollte ich nach dem Generieren verschärfen?',
        html: '<p>Die Ableitung liefert Typen, keine Regeln. Machen Sie aus <code>z.string()</code> ein <code>.email()</code>, <code>.uuid()</code> oder <code>.datetime()</code>, wo das Feld genau das ist. Ergänzen Sie <code>.min()</code> und <code>.max()</code> bei Zahlen und Strings. Ersetzen Sie einen einfachen String durch <code>z.enum([...])</code>, wenn die Wertemenge feststeht. Fügen Sie <code>.nullable()</code> hinzu, wo die API <code>null</code> senden kann – das ist etwas anderes als <code>.optional()</code>, das einen fehlenden Schlüssel erlaubt. Die Verwechslung der beiden ist der häufigste Fehler in von Hand verschärften Schemas.</p>'
      }
    ]
  },

  'json-to-prisma': {
    architectureSummary:
      'Analysiert JSON-Objekte im Browser und erzeugt daraus schema.prisma-Modelle: @id-Primärschlüssel, die Skalartypen Int, Float, DateTime und Boolean, optionale Felder (?) und einen PostgreSQL-datasource-Block. Ihr internes Datenbankdesign bleibt dabei vertraulich.',
    useCases: [
      'Ein Prisma-Schema aus einer bestehenden API-Antwort oder einem JSON-Export aufsetzen',
      'Dokumente aus MongoDB oder Firestore mit Prisma nach PostgreSQL migrieren',
      'Ein Modell für ein neues Feature aus einem Beispiel-Payload entwerfen',
      'Eine JSON-Seed-Datei in ein Schema plus typisiertes Seed-Skript verwandeln',
      'Einen typisierten Datenbank-Client für Daten bekommen, die als JSON vorliegen'
    ],
    sections: [
      {
        h2: 'Wie werden Prisma-Skalartypen abgeleitet?',
        html: '<p>Aus den JSON-Werten, mit einem Haken: JSON hat nur einen Zahlentyp, ganze Zahlen werden daher <code>Int</code>, gebrochene <code>Float</code>. Das ist geraten, und es ist das Feld, das am häufigsten falsch ist – ein Betrag, der im Beispiel zufällig <code>100</code> ist, lehnt später <code>100.5</code> ab, und Geldbeträge gehören ohnehin in <code>Decimal</code> statt <code>Float</code>. Strings im ISO-8601-Format werden <code>DateTime</code>, alles andere <code>String</code>. Prüfen Sie die Zahlenfelder vor der Migration.</p>'
      },
      {
        h2: 'Was ist mit Relationen und verschachtelten Objekten?',
        html: '<p>Prisma-Modelle sind relational, ein verschachteltes Objekt ist also eigentlich ein Hinweis auf ein zweites Modell mit Relation. Die Ableitung kann das nicht entscheiden – sie weiß nicht, ob <code>author</code> ein eingebetteter Wert oder ein Fremdschlüssel ist –, daher werden verschachtelte Strukturen als <code>Json</code>-Felder ausgegeben, die PostgreSQL und MySQL beide unterstützen. Wo die Verschachtelung wirklich eine Beziehung ist, teilen Sie sie in ein zweites Modell auf und ergänzen auf beiden Seiten passende <code>@relation</code>-Felder; den Join erzeugt Prisma dann selbst.</p>'
      },
      {
        h2: 'Ist das generierte Schema bereit für die Migration?',
        html: '<p>Es lässt sich migrieren, aber prüfen Sie es vorher, denn <code>prisma migrate</code> bringt das Schema in eine echte Datenbank. Die Ableitung erzeugt keine <code>@unique</code>-Constraints, keine Indizes auf Fremdschlüsseln, keine expliziten <code>@db</code>-Längenangaben und keine Cascade-Regeln. Sie kennt auch Ihre Strategie für Primärschlüssel nicht – ob <code>@default(autoincrement())</code>, <code>@default(cuid())</code> oder <code>@default(uuid())</code> passt. Führen Sie die erste Migration gegen eine Entwicklungsdatenbank aus, nie gegen Produktion.</p>'
      }
    ]
  },

  'json-to-drizzle': {
    architectureSummary:
      'Wandelt JSON-Payloads im Browser in dialektspezifische Drizzle-ORM-Module um (drizzle-orm/pg-core, mysql-core oder sqlite-core). Die passenden Spaltenhelfer werden exakt importiert, einschließlich jsonb/json für verschachtelte Metadaten, ID-Spalten erhalten .primaryKey(). Ihre Tabellendefinitionen erreichen keinen externen Server.',
    useCases: [
      'Schnell ein Drizzle-Schema aus einer bestehenden JSON-API oder einem Export aufsetzen',
      'Eine Tabelle für ein neues Feature aus einem Beispiel-Payload ergänzen',
      'Ein Projekt von einem untypisierten Query Builder auf Drizzle umstellen',
      'Eine Tabelle für Webhook-Events anlegen, die Sie als JSON erhalten',
      'Ein Schema für Edge- oder Serverless-Laufzeiten erzeugen, für die Drizzle gut geeignet ist'
    ],
    sections: [
      {
        h2: 'Warum ist der Dialekt wichtig?',
        html: '<p>Weil die Spaltenhelfer von Drizzle bewusst dialektspezifisch sind und sich nicht mischen lassen, ohne dass das Kompilieren scheitert. PostgreSQL nutzt <code>pgTable</code> mit <code>serial</code>, <code>text</code> und <code>timestamp</code>; MySQL <code>mysqlTable</code> mit <code>int</code>, <code>varchar</code> (mit Pflichtangabe der Länge) und <code>datetime</code>; SQLite <code>sqliteTable</code> mit <code>integer</code> und <code>text</code> – ohne nativen Boolean- oder Datumstyp, beides wird als Integer gespeichert. Wählen Sie den Dialekt also vorab, statt die Ausgabe später umzubauen.</p>'
      },
      {
        h2: 'Wie schneidet Drizzle im Vergleich zu Prisma ab?',
        html: '<p>Beide lösen dasselbe Problem mit gegensätzlichen Ansätzen. <a href="/de/tools/json-to-prisma">Prisma</a> nutzt eine eigene Schemasprache und einen generierten Client – ein sehr sauberes deklaratives Modell und hervorragende Migrationen, dafür ein Build-Schritt und eine schwerere Laufzeit. Drizzle ist reines TypeScript mit einem schlanken, SQL-nahen Query Builder: kein Codegen, ein kleines Bundle für Edge-Laufzeiten und Abfragen, die wie das resultierende SQL aussehen. Wählen Sie Drizzle, wenn Sie nah an SQL bleiben wollen, Prisma, wenn Sie die Abstraktion bevorzugen.</p>'
      },
      {
        h2: 'Was muss ich von Hand ergänzen?',
        html: '<p>Alles Relationale und die Constraints. Die Ableitung erzeugt Spalten, aber keine Fremdschlüssel per <code>references()</code>, keine <code>unique()</code>-Constraints, keine zusammengesetzten Indizes und keine <code>relations()</code>-Deklarationen, die Drizzles relationale Abfragen erst ermöglichen. Sie kann auch Ihre ID-Strategie nicht wählen – <code>serial</code>, <code>uuid</code> oder ein in der Anwendung erzeugter Schlüssel. Prüfen Sie unter MySQL jede <code>varchar</code>-Länge: Der abgeleitete Standard passt selten für Produktion.</p>'
      }
    ]
  },

  'json-to-graphql': {
    architectureSummary:
      'Wandelt geparste JSON-Strukturen im Browser-Speicher in spezifikationskonforme GraphQL-SDL-Definitionen um. Kennungen werden zu ID, Ganzzahlen zu Int, Gleitkommazahlen zu Float, und verschachtelte Objekte werden als eigene Typen ausgegeben – ohne dass Daten ein Backend erreichen.',
    useCases: [
      'Ein GraphQL-Schema entwerfen, das einen bestehenden REST-Endpunkt umschließt',
      'Typen für einen neuen Resolver aus einer Beispielantwort gestalten',
      'Eine REST-API schrittweise, Payload für Payload, auf GraphQL umstellen',
      'SDL als Vertrag mit dem Frontend-Team erstellen',
      'Typen für einen Mock-GraphQL-Server in Tests skizzieren'
    ],
    sections: [
      {
        h2: 'Wie werden JSON-Werte auf GraphQL-Skalare abgebildet?',
        html: '<p>Strings werden <code>String</code>, Booleans <code>Boolean</code>, ganze Zahlen <code>Int</code> und gebrochene Zahlen <code>Float</code>. Ein Feld namens <code>id</code> wird zu <code>ID</code>, dem Skalar, den GraphQL für Kennungen reserviert und als String serialisiert. Zwei Grenzen sollten Sie kennen: <code>Int</code> ist in GraphQL eine vorzeichenbehaftete 32-Bit-Ganzzahl, große IDs und Zeitstempel in Millisekunden laufen über und sollten <code>ID</code> oder ein eigener Skalar sein. Und es gibt keinen eingebauten Datumstyp – ISO-8601-Strings bleiben <code>String</code>, solange Sie keinen eigenen <code>DateTime</code>-Skalar definieren.</p>'
      },
      {
        h2: 'Warum ist Nullbarkeit umgekehrt zu dem, was man erwartet?',
        html: '<p>In GraphQL ist jedes Feld standardmäßig nullbar, und <code>!</code> markiert es als nicht-null – genau umgekehrt zu TypeScript, wo man Optionalität ausdrücklich angibt. Die Ableitung beginnt deshalb großzügig, und das ist die sichere Richtung: Ein nullbares Feld lässt sich später verschärfen, während das Entfernen eines <code>!</code> aus einem veröffentlichten Schema für jeden Client, der sich darauf verlässt, ein Breaking Change ist. Setzen Sie <code>!</code> nur, wo der Server wirklich einen Wert garantiert, und denken Sie daran, dass ein fehlschlagendes Nicht-null-Feld sein Elternobjekt auf null setzt.</p>'
      },
      {
        h2: 'Was liefert die Ableitung nicht?',
        html: '<p>Die Teile eines Schemas, die Designentscheidungen sind und keine Struktur: Argumente und Paginierung für Abfragen, Interfaces und Unions für polymorphe Daten, <code>enum</code>-Typen für feste Wertemengen und <code>input</code>-Typen für Mutationsargumente – GraphQL verlangt dafür eigene Eingabetypen und akzeptiert dort keine Ausgabetypen. Auch Beziehungen zwischen Typen kann die Ableitung nicht sehen, und genau dort liegt der größte Teil des Werts eines GraphQL-Schemas.</p>'
      }
    ]
  },

  jsonpath: {
    architectureSummary:
      'Wertet JSONPath-Selektoren ($, Platzhalter *, rekursiven Abstieg .., Array-Slices [start:end] und Vergleichsfilter wie [?(@.price < 10)]) synchron im Browser-Speicher aus. Weder Ihre Daten noch Ihre Filterausdrücke werden an Dritte übertragen.',
    useCases: [
      'Den genauen Pfad zu einem tief verschachtelten Wert in einer API-Antwort finden',
      'Ein einzelnes Feld aus jedem Element eines großen Arrays extrahieren',
      'Assertions für Vertrags- oder Integrationstests schreiben',
      'Eine Log-Pipeline oder Monitoring-Regel konfigurieren, die JSON-Felder auswählt',
      'Einen unbekannten Payload schneller erkunden als durch Scrollen'
    ],
    sections: [
      {
        h2: 'Was sind die wichtigsten JSONPath-Operatoren?',
        html: '<p><code>$</code> ist die Wurzel des Dokuments, jeder Ausdruck beginnt dort. <code>.key</code> oder <code>[\'key\']</code> wählt ein Kindelement – die Klammerschreibweise brauchen Sie, wenn der Schlüssel ein Leerzeichen oder einen Bindestrich enthält. <code>*</code> passt auf alle Kinder einer Ebene. <code>..</code> ist der rekursive Abstieg, <code>$..price</code> findet also jedes <code>price</code> in beliebiger Tiefe. <code>[0]</code> indiziert ein Array, <code>[-1]</code> zählt vom Ende, <code>[1:4]</code> ist ein Slice. <code>[?(@.stock &gt; 0)]</code> filtert, wobei <code>@</code> das geprüfte Element ist.</p>'
      },
      {
        h2: 'Wie funktionieren Filterausdrücke?',
        html: '<p>Ein Filter behält die Elemente, für die eine Bedingung wahr ist; <code>@</code> steht dabei für das aktuelle Element. <code>$.products[?(@.price &lt; 20)]</code> liefert die günstigen Produkte, <code>$.users[?(@.role == \'admin\')].email</code> nur die E-Mail-Adressen der Admins. Bedingungen lassen sich mit <code>&amp;&amp;</code> und <code>||</code> verknüpfen, und die bloße Angabe eines Feldes prüft seine Existenz: <code>$.items[?(@.discount)]</code> trifft auf Artikel mit Rabatt. Exotischere Filtersyntax wird nicht überall gleich unterstützt, halten Sie Bedingungen also einfach, wenn der Ausdruck auch anderswo laufen soll.</p>'
      },
      {
        h2: 'JSONPath, jq oder JMESPath?',
        html: '<p>Sie überschneiden sich, sind aber nicht austauschbar. JSONPath ist am weitesten verbreitet – in Kubernetes, Spring, Postman und vielen Log-Pipelines – und eignet sich am besten zum Auswählen. <a href="https://jqlang.github.io/jq/" rel="nofollow">jq</a> ist eine vollständige Transformationssprache für die Kommandozeile und kann Dokumente umbauen, aggregieren und neu erzeugen, was JSONPath nicht kann. JMESPath, das die AWS CLI nutzt, liegt mit einer strengeren Spezifikation dazwischen. Nehmen Sie JSONPath, wenn Ihre Plattform es bereits spricht, und jq, wenn Sie transformieren statt nur extrahieren müssen.</p>'
      }
    ]
  },

  viewer: {
    architectureSummary:
      'Baut eine interaktive, einklappbare Knotenhierarchie direkt im Browser-DOM auf und versieht jeden Wert und Zweig mit einem Typ-Badge (string, number, boolean, null, array, object) sowie der Anzahl der Kindelemente. Die Suche behält die übergeordneten Pfade bei, blendet Nicht-Treffer ab und läuft vollständig lokal.',
    useCases: [
      'Die Struktur einer unbekannten API-Antwort verstehen, bevor Sie Code dafür schreiben',
      'Ein einzelnes Feld in einer großen, tief verschachtelten Konfigurationsdatei finden',
      'Nachsehen, wie viele Elemente ein Array tatsächlich enthält',
      'Einen JSON-Logeintrag oder Webhook-Body lesen, der als einzelne Zeile ankam',
      'Die Struktur eines Payloads in einem Review oder beim Debugging erklären'
    ],
    sections: [
      {
        h2: 'Wann ist eine Baumansicht besser als formatierter Text?',
        html: '<p>Sobald Verschachtelung oder Größe den Punkt überschreiten, an dem Einrückung noch hilft. Ein formatiertes Dokument mit 5.000 Zeilen ist theoretisch lesbar, praktisch aber nicht: Sie sehen nie einen Schlüssel der obersten Ebene und einen Blattwert gleichzeitig, und beim Scrollen verlieren Sie die Orientierung. Eingeklappte Zweige halten die relevanten Teile nebeneinander auf dem Bildschirm. Die Anzahl der Kindelemente beantwortet Fragen, die Text nicht beantwortet – ob ein Array drei oder dreitausend Elemente hat, sehen Sie auf einen Blick.</p>'
      },
      {
        h2: 'Wie unterscheidet sich die Suche von Strg+F?',
        html: '<p>Die Browsersuche arbeitet auf dem angezeigten Text, findet also nur Treffer in aufgeklappten Zweigen und liefert keinen strukturellen Kontext. Die Baumsuche durchsucht das gesamte geparste Dokument einschließlich eingeklappter Zweige und hält die übergeordneten Knoten jedes Treffers sichtbar, sodass Sie den Pfad dorthin sehen. Bei Dokumenten mit Tausenden Knoten ist das der entscheidende Unterschied: Strg+F findet einen String, die Baumsuche zeigt, wo er steht.</p>'
      },
      {
        h2: 'Was verraten die Typ-Badges?',
        html: '<p>Sie machen genau die Unterschiede sichtbar, die die meisten Fehler verursachen, denn in formatiertem Text erkennt man JSON-Typen nur am genauen Hinsehen auf die Anführungszeichen. Mit Badge ist sofort klar, dass <code>"42"</code> ein String und <code>42</code> eine Zahl ist, dass <code>null</code> ein Wert und kein fehlender Schlüssel ist und dass ein leeres Array etwas anderes ist als ein leeres Objekt. Genau diese Abweichungen brechen stark typisierte Clients, und sie hier zu entdecken geht schneller, als später eine fehlgeschlagene <a href="/de/tools/json-to-zod">Zod</a>-Validierung zu debuggen.</p>'
      }
    ]
  }
};
