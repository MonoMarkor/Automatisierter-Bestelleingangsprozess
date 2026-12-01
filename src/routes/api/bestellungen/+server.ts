import { json, error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { extrahiereBestellung } from '../../../lib/server/extraktion';
import { pruefeBestellung } from '../../../lib/server/validierung';

export const POST: RequestHandler = async ({ locals }) => {
  const user = await locals.getUser();
  if (!user) error(401, 'Nicht angemeldet');

  // 1. Extraktion (simuliert)
  const daten = extrahiereBestellung();

  // 2. Speichern mit Status "neu"
  const { data: neu, error: insertFehler } = await locals.supabase
    .from('bestellungen')
    .insert({ ...daten, status: 'neu' })
    .select()
    .single();
  if (insertFehler) error(500, insertFehler.message);

  // 3. Vollständigkeitsprüfung, dann Status setzen.
  //    Die ERP-Übergabe wird hier nur simuliert: gültig = "uebermittelt".
  const probleme = pruefeBestellung(daten);
  const status = probleme.length > 0 ? 'fehlerhaft' : 'uebermittelt';

  const { data: aktualisiert, error: updateFehler } = await locals.supabase
    .from('bestellungen')
    .update({ status, fehlergrund: probleme.join(', ') || null })
    .eq('id', neu.id)
    .select()
    .single();
  if (updateFehler) error(500, updateFehler.message);

  return json(aktualisiert, { status: 201 });
};