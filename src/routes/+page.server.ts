import { error, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
  const user = await locals.getUser();
  if (!user) redirect(303, '/login');

  const { data, error: dbFehler } = await locals.supabase
    .from('bestellungen')
    .select('*')
    .order('erstellt_am', { ascending: false });
  if (dbFehler) error(500, dbFehler.message);

  const bestellungen = data ?? [];
  const heute = new Date().toISOString().slice(0, 10);

  const gesamt = bestellungen.length;
  const fehlerhaft = bestellungen.filter((b) => b.status === 'fehlerhaft').length;
  const uebermittelt = bestellungen.filter((b) => b.status === 'uebermittelt').length;
  const heuteAnzahl = bestellungen.filter((b) => b.erstellt_am.startsWith(heute)).length;

  return {
    email: user.email,
    bestellungen,
    kpis: {
      heute: heuteAnzahl,
      gesamt,
      uebermittelt,
      fehlerquote: gesamt > 0 ? Math.round((fehlerhaft / gesamt) * 100) : 0
    }
  };
};

export const actions: Actions = {
  logout: async ({ locals }) => {
    await locals.supabase.auth.signOut();
    redirect(303, '/login');
  }
};