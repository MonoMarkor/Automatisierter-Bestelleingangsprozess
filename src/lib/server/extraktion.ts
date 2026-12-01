export type ExtrahierteBestellung = {
  kundenname: string | null;
  artikelnummer: string | null;
  menge: number | null;
  lieferdatum: string | null;
  adresse: string | null;
};

const kunden = ['Müller Bürobedarf GmbH', 'Schmidt & Söhne KG', 'Technik Weber AG', 'Bäckerei Hoffmann'];
const adressen = ['Hauptstraße 12, 99084 Erfurt', 'Gartenweg 3, 07743 Jena', 'Industrieallee 8, 99423 Weimar'];
const artikel = ['A-1001', 'A-2040', 'B-3310', 'C-5005'];

const zufall = <T>(liste: T[]): T => liste[Math.floor(Math.random() * liste.length)];

/**
 * SIMULIERTE KI-Extraktion.
 * Im echten Projekt: Aufruf von Microsoft Foundry (Document Intelligence)
 * mit dem PDF-Anhang oder dem E-Mail-Text.
 */
export function extrahiereBestellung(): ExtrahierteBestellung {
  const lieferdatum = new Date();
  lieferdatum.setDate(lieferdatum.getDate() + 3 + Math.floor(Math.random() * 10));

  const bestellung: ExtrahierteBestellung = {
    kundenname: zufall(kunden),
    artikelnummer: zufall(artikel),
    menge: 1 + Math.floor(Math.random() * 50),
    lieferdatum: lieferdatum.toISOString().slice(0, 10),
    adresse: zufall(adressen)
  };

  // In ca. 25 % der Fälle fehlt ein Feld, damit der Fehlerfall sichtbar wird.
  if (Math.random() < 0.25) {
    const felder = Object.keys(bestellung) as (keyof ExtrahierteBestellung)[];
    bestellung[zufall(felder)] = null;
  }

  return bestellung;
}