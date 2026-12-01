<script lang="ts">
  import { invalidateAll } from '$app/navigation';

  let { data } = $props();
  let laedt = $state(false);
  let fehler = $state('');

  async function neueBestellung() {
    laedt = true;
    fehler = '';
    try {
      const res = await fetch('/api/bestellungen', { method: 'POST' });
      if (!res.ok) throw new Error('Anfrage fehlgeschlagen');
      await invalidateAll(); // lädt die Dashboard-Daten neu
    } catch (e) {
      fehler = e instanceof Error ? e.message : 'Unbekannter Fehler';
    } finally {
      laedt = false;
    }
  }

  const farben: Record<string, string> = {
    neu: '#3b82f6',
    in_pruefung: '#f59e0b',
    fehlerhaft: '#ef4444',
    uebermittelt: '#22c55e'
  };
</script>

<header>
  <h1>Bestellungen</h1>
  <form method="POST" action="?/logout">
    <span>{data.email}</span>
    <button type="submit">Abmelden</button>
  </form>
</header>

<section class="kpis">
  <div class="kpi"><span>Bestellungen heute</span><strong>{data.kpis.heute}</strong></div>
  <div class="kpi"><span>Gesamt</span><strong>{data.kpis.gesamt}</strong></div>
  <div class="kpi"><span>Übermittelt</span><strong>{data.kpis.uebermittelt}</strong></div>
  <div class="kpi"><span>Fehlerquote</span><strong>{data.kpis.fehlerquote} %</strong></div>
</section>

<p>
  <button onclick={neueBestellung} disabled={laedt}>
    {laedt ? 'Wird verarbeitet…' : 'Neue Mock-Bestellung'}
  </button>
  {#if fehler}<span class="fehler">{fehler}</span>{/if}
</p>

<div class="scroll">
  <table>
    <thead>
      <tr>
        <th>Eingang</th><th>Kunde</th><th>Artikel</th><th>Menge</th>
        <th>Lieferdatum</th><th>Adresse</th><th>Status</th><th>Fehlergrund</th>
      </tr>
    </thead>
    <tbody>
      {#each data.bestellungen as b (b.id)}
        <tr>
          <td>{new Date(b.erstellt_am).toLocaleString('de-DE')}</td>
          <td>{b.kundenname ?? '–'}</td>
          <td>{b.artikelnummer ?? '–'}</td>
          <td>{b.menge ?? '–'}</td>
          <td>{b.lieferdatum ?? '–'}</td>
          <td>{b.adresse ?? '–'}</td>
          <td><span class="status" style="background:{farben[b.status]}">{b.status}</span></td>
          <td>{b.fehlergrund ?? ''}</td>
        </tr>
      {:else}
        <tr><td colspan="8">Noch keine Bestellungen.</td></tr>
      {/each}
    </tbody>
  </table>
</div>

<style>
  header { display: flex; justify-content: space-between; align-items: center; }
  header form { display: flex; gap: 0.75rem; align-items: center; }
  .kpis { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 1rem; margin: 1rem 0; }
  .kpi { border: 1px solid #ccc; border-radius: 8px; padding: 1rem; display: flex; flex-direction: column; }
  .kpi strong { font-size: 1.8rem; }
  .scroll { overflow-x: auto; }
  table { border-collapse: collapse; width: 100%; }
  th, td { text-align: left; padding: 0.5rem; border-bottom: 1px solid #ddd; }
  .status { color: white; padding: 0.15rem 0.5rem; border-radius: 999px; font-size: 0.85rem; }
  .fehler { color: #ef4444; margin-left: 0.75rem; }
</style>