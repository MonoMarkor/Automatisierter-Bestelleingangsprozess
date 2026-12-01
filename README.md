# Automatisierter Bestelleingangsprozess (Proof of Concept)

Prototyp für die Handels GmbH: Bestellungen werden (simuliert) extrahiert,
geprüft, gespeichert und in einem Dashboard mit Status und Kennzahlen angezeigt.

## Lösung und Architektur

![Prozessdiagramm](prozessdiagramm.png)

| Schritt | Echtes Projekt | Dieser Prototyp |
|---|---|---|
| E-Mail-Eingang | Logic App / Power Automate am Postfach | Button im Dashboard löst eine Mock-Bestellung aus |
| Extraktion | Microsoft Foundry (Document Intelligence) | Hartcodierte bzw. zufällige Beispieldaten |
| Annahme und Validierung | Azure Function oder API | SvelteKit-Endpoint `POST /api/bestellungen` |
| Speicherung | Azure SQL oder Supabase | Supabase (Postgres) |
| ERP-Übergabe | API-Aufruf mit Wiederholung bei Fehlern | Nur Statuswechsel auf `uebermittelt` |
| Dashboard und Login | SvelteKit mit MS Entra ID | SvelteKit mit Supabase Auth |

**Status-Modell:** `neu` → `uebermittelt` oder `fehlerhaft`

## Lokal starten

Voraussetzung: Docker. Node muss nicht installiert sein.

1. Supabase-Projekt anlegen und im SQL Editor den Inhalt von `db/schema.sql` ausführen.
2. Unter Authentication → Users einen Nutzer anlegen ("Auto Confirm User" aktivieren).
3. `.env.example` nach `.env` kopieren und ausfüllen
   (`PUBLIC_SUPABASE_URL`, `PUBLIC_SUPABASE_ANON_KEY` aus Project Settings → API).
4. Starten: `docker compose up` (beim ersten Start dauert die Installation etwa eine Minute)
5. Öffnen: http://localhost:5173, mit dem angelegten Nutzer anmelden

Stoppen: `docker compose down`

## Bekannte Einschränkungen

- Keine echte PDF- oder E-Mail-Verarbeitung, die Extraktion ist simuliert (ca. 25 % der Bestellungen haben absichtlich ein fehlendes Feld).
- ERP-Übergabe wird nur durch einen Statuswechsel simuliert.
- Fehlerhafte Bestellungen können im Dashboard noch nicht korrigiert werden, und es gibt keine Benachrichtigung.
- Alle angemeldeten Nutzer haben dieselben Rechte, Rollen sind nicht umgesetzt.
- Keine automatisierten Tests, keine Duplikaterkennung.
- Das Dashboard aktualisiert sich nach Klick auf den Button, nicht live.

## Annahmen und Entscheidungen

- **Kein separates Backend:** Die Datenannahme ist ein SvelteKit-Server-Endpoint.
  Das hält den Prototyp klein, Frontend und API teilen sich Typen und Deployment.
- **Supabase statt Mock:** Datenbank und Auth in einem Dienst, Zugriffsschutz über Row Level Security.
- **Keine PDF-Verarbeitung:** Die Extraktion ist simuliert, damit der Fokus auf dem Datenfluss liegt.
- **Docker für die Entwicklung:** Jeder bekommt dieselbe Node-Version ohne lokale Installation.
- Fragen an den Kunden und getroffene Annahmen: siehe `fragenkatalog.md`.

## Technisches Konzept (echte Umsetzung)

- **Logic App / Power Automate:** liest das Postfach und startet den Prozess ohne eigenen Code.
- **Azure Functions:** Verarbeitung pro Bestellung, skaliert bei 50 bis 100 Bestellungen pro Tag kostengünstig.
- **Microsoft Foundry / Document Intelligence:** Extraktion aus PDFs und E-Mail-Texten.
- **Datenbank (Supabase oder Azure SQL):** Status und Historie jeder Bestellung nachvollziehbar speichern.
- **SvelteKit:** Dashboard und API in einem Projekt, wenig Overhead für einen kleinen Anwendungsfall.
- **Entra ID:** Single Sign-on, das beim Kunden voraussichtlich schon vorhanden ist.

## Ausblick

**Deployment in Azure (Idee):**
- Frontend und API als Azure Static Web Apps oder Container (Azure Container Apps)
- Verarbeitung per Azure Functions, Warteschlange (Service Bus) für Wiederholungen
- Secrets in Azure Key Vault
- CI/CD mit GitHub Actions: Lint und Tests bei jedem Pull Request, Deployment nach Merge auf `main`

**Microsoft Foundry für die Dokumentklassifizierung (Idee):**
- Eingehende E-Mail und Anhang über Logic App abholen und in einen Blob Storage legen
- Dokument per Document Intelligence oder Foundry-Modell klassifizieren und Felder extrahieren
- Ergebnis mit Konfidenzwert zurückgeben: hoher Wert wird automatisch weiterverarbeitet, niedriger Wert geht zur manuellen Prüfung
- Ergebnisse gegen Stammdaten (Kunden, Artikel) validieren

**Authentifizierung:** Statt Supabase Auth würde Microsoft Entra ID per OpenID Connect genutzt,
Rollen (Ansehen, Korrigieren, Admin) über Entra-Gruppen.