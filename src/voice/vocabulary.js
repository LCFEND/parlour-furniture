/** Everyday words mapped to catalogue filters. Longer phrases are matched first. */
const SEATS = ['Armchair', 'Dining Chair', 'Office Chair'];
const TABLES = ['Coffee Table', 'Dining Table', 'Bedside Table'];
const WOODEN = ['oak', 'walnut', 'ash', 'painted'];

const TERMS = [
  ['type', ['Sofa'], 'sofas?|couch(?:es)?|settees?'],
  ['type', ['Armchair'], 'arm ?chairs?|easy chairs?|reading chairs?'],
  ['type', ['Dining Chair'], 'dining(?: room)? chairs?|kitchen chairs?'],
  ['type', ['Office Chair'], '(?:home )?office chairs?|desk chairs?|swivel chairs?'],
  ['type', ['Bar Stool'], '(?:bar |kitchen )?stools?'],
  ['type', ['Coffee Table'], 'coffee tables?'],
  ['type', ['Dining Table'], 'dining(?: room)? tables?|kitchen tables?'],
  ['type', ['Bedside Table'], 'bedside(?: tables?)?|night ?stands?'],
  ['type', ['Desk'], 'desks?'],
  ['type', ['Bed'], 'beds?'],
  ['type', ['Wardrobe'], 'wardrobes?|closets?'],
  ['type', ['Bookcase'], 'book ?cases?|book ?shel(?:f|ves)|shelves|shelving'],
  ['type', ['Sideboard'], 'side ?boards?|cabinets?|cupboards?'],
  ['type', ['Floor Lamp'], '(?:floor )?lamps?|lights?|lighting'],
  ['type', ['Rug'], 'rugs?|carpets?'],
  ['type', ['Mirror'], 'mirrors?'],
  ['type', SEATS, 'chairs?'],
  ['type', TABLES, 'tables?'],

  ['feature', ['work-from-home'], 'work(?:ing)? from home'],
  ['feature', ['small-space'], 'small (?:spaces?|rooms?|flats?)|compact'],
  ['feature', ['cosy'], 'cosy|cozy'],
  ['feature', ['easy-clean'], 'easy (?:to )?clean|wipe clean'],
  ['feature', ['family'], 'family friendly|kid friendly|child friendly'],
  ['feature', ['storage'], 'storage'],
  ['feature', ['reading'], 'reading'],
  ['feature', ['statement'], 'statement(?: piece)?|eye catching'],

  ['room', ['Living room'], 'living rooms?|lounge|sitting room'],
  ['room', ['Dining room'], 'dining rooms?|kitchen'],
  ['room', ['Bedroom'], 'bedrooms?'],
  ['room', ['Home office'], '(?:home )?office|study'],
  ['room', ['Hallway'], 'hall(?:way)?'],

  ['colour', ['green'], 'green|olive|sage'],
  ['colour', ['blue'], 'blue|navy|teal'],
  ['colour', ['grey'], 'gr[ea]y|charcoal'],
  ['colour', ['cream'], 'cream|beige|ivory'],
  ['colour', ['mustard'], 'mustard|yellow|gold'],
  ['colour', ['pink'], 'pink|blush'],
  ['colour', ['red'], 'red|burgundy'],
  ['colour', ['black'], 'black'],
  ['colour', ['white'], 'white'],
  ['colour', ['brown'], 'brown|tan'],

  ['material', ['oak'], 'oak'],
  ['material', ['walnut'], 'walnut'],
  ['material', ['ash'], 'ash'],
  ['material', ['painted'], 'painted'],
  ['material', WOODEN, 'wood(?:en)?|timber'],
  ['material', ['linen'], 'linen'],
  ['material', ['velvet'], 'velvet'],
  ['material', ['wool'], 'wool(?:len)?'],
  ['material', ['cotton'], 'cotton'],
  ['material', ['leather'], 'leather'],

  ['style', ['Scandinavian'], 'scandinavian|scandi|nordic'],
  ['style', ['Mid-century'], 'mid ?century|retro|vintage'],
  ['style', ['Industrial'], 'industrial'],
  ['style', ['Traditional'], 'traditional|classic|rustic|country'],
  ['style', ['Modern'], 'modern|contemporary|minimalist'],
];

export const VOCABULARY = TERMS.map(([key, values, pattern]) => ({
  key,
  values,
  pattern: new RegExp(`\\b(?:${pattern})\\b`, 'g'),
}));

export const FILLER = new Set(
  `a an the i im i'm me my we our you your it its is are be to for of in on at with and or that this these those
  some any something anything one ones piece pieces item items thing things product products furniture stuff want
  need like love looking look would could can please show find search get give see have browse display view
  only just also more really very quite nice good all them there here made colour coloured color colored style
  styled priced price costing pounds pound quid filter by from so about got do does has`.split(/\s+/),
);
