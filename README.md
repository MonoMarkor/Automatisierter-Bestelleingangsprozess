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

**Status-Modell:** `neu` → `in_pruefung` → `uebermittelt` oder `fehlerhaft`

## Lokal starten

Voraussetzung: Docker. Node muss nicht installiert sein.

1. `.env.example` nach `.env` kopieren und ausfüllen:
   - `PUBLIC_SUPABASE_URL`
   - `PUBLIC_SUPABASE_ANON_KEY`
2. Tabelle `bestellungen` in Supabase anlegen (SQL siehe `db/schema.sql`).
3. Nutzer in Supabase unter Authentication → Users anlegen.
4. Starten: `docker compose up`
5. Öffnen: http://localhost:5173

Stoppen: `docker compose down`

## Annahmen und Entscheidungen

- **Kein separates Backend:** Die Datenannahme ist ein SvelteKit-Server-Endpoint.
  Das hält den Prototyp klein, Frontend und API teilen sich Typen und Deployment.
- **Supabase statt Mock:** Datenbank und Auth in einem Dienst, Zugriffsschutz über Row Level Security.
- **Keine PDF-Verarbeitung:** Die Extraktion ist simuliert, damit der Fokus auf dem Datenfluss liegt.
- **Docker für die Entwicklung:** Jeder bekommt dieselbe Node-Version ohne lokale Installation.
- Fragen an den Kunden und getroffene Annahmen: siehe `fragenkatalog.md`.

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

## Reflexion

TODO: Am Ende ausfüllen
- Was lief gut?
- Welche Herausforderungen gab es?
- Was würde ich in einem echten Kundenprojekt anders machen?