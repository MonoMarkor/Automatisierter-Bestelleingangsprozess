import type { ExtrahierteBestellung } from './extraktion';

/** Gibt eine Liste der Probleme zurück. Leere Liste = Bestellung ist vollständig. */
export function pruefeBestellung(b: ExtrahierteBestellung): string[] {
  const probleme: string[] = [];
  if (!b.kundenname) probleme.push('Kundenname fehlt');
  if (!b.artikelnummer) probleme.push('Artikelnummer fehlt');
  if (b.menge === null || b.menge <= 0) probleme.push('Menge fehlt oder ungültig');
  if (!b.lieferdatum) probleme.push('Lieferdatum fehlt');
  if (!b.adresse) probleme.push('Adresse fehlt');
  return probleme;
}