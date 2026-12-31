/**
 * Seed catalogue: 16 product types x 15 ranges = 240 products.
 * It is generated from rules so every item has consistent, complete data.
 */

export const COLOURS = {
  green: '#4f7358',
  blue: '#3f6591',
  grey: '#8b9096',
  cream: '#e6dcc6',
  mustard: '#cf9a2c',
  pink: '#d79aa2',
  red: '#a8433f',
  black: '#33333a',
  white: '#f4f3ef',
  brown: '#86603f',
};

export const WOODS = { oak: '#c99f6b', walnut: '#75503a', ash: '#dcc6a0', painted: '#5b5663' };

export const FEATURES = {
  cosy: 'Cosy',
  'small-space': 'Small spaces',
  family: 'Family friendly',
  'work-from-home': 'Working from home',
  storage: 'Extra storage',
  statement: 'Statement piece',
  'easy-clean': 'Easy to clean',
  reading: 'Reading corner',
  hosting: 'Hosting guests',
};

export const ROOMS = ['Living room', 'Dining room', 'Bedroom', 'Home office', 'Hallway'];
export const STYLES = ['Scandinavian', 'Mid-century', 'Industrial', 'Traditional', 'Modern'];

const RANGES = [
  { name: 'Harbour', style: 'Scandinavian', wood: 'ash', note: 'Pale timber and soft, rounded edges keep it light on the eye.' },
  { name: 'Willow', style: 'Traditional', wood: 'oak', note: 'Turned details and gentle curves nod to classic country furniture.' },
  { name: 'Juniper', style: 'Mid-century', wood: 'walnut', note: 'Tapered legs and a low, clean profile give it a 1950s feel.' },
  { name: 'Marlow', style: 'Modern', wood: 'painted', note: 'Crisp lines and hidden fixings make for a calm, tidy shape.' },
  { name: 'Aspen', style: 'Scandinavian', wood: 'oak', note: 'Honest joinery and a matt finish let the grain do the talking.' },
  { name: 'Hazel', style: 'Mid-century', wood: 'oak', note: 'Slim legs and a slight tilt make it look ready to move.' },
  { name: 'Foundry', style: 'Industrial', wood: 'walnut', note: 'Dark steel and visible bolts give it a workshop character.' },
  { name: 'Clover', style: 'Traditional', wood: 'painted', note: 'Panelled details and a hand-finished look suit older homes.' },
  { name: 'Bramble', style: 'Traditional', wood: 'walnut', note: 'Deep colour and solid proportions make it feel well settled.' },
  { name: 'Meadow', style: 'Scandinavian', wood: 'ash', note: 'Simple, airy proportions work well in low light.' },
  { name: 'Rowan', style: 'Modern', wood: 'oak', note: 'Straight edges and even spacing keep the look quiet.' },
  { name: 'Anvil', style: 'Industrial', wood: 'oak', note: 'Chunky timber meets a blackened metal frame.' },
  { name: 'Ember', style: 'Mid-century', wood: 'walnut', note: 'Warm timber and a gently curved outline add character.' },
  { name: 'Poppy', style: 'Modern', wood: 'ash', note: 'A bold, simple shape that holds a room together.' },
  { name: 'Robin', style: 'Scandinavian', wood: 'painted', note: 'Neat, compact and made for everyday use.' },
];

const SOFT = ['linen', 'velvet', 'wool', 'cotton', 'leather'];

const TYPES = [
  { type: 'Sofa', category: 'Seating', rooms: ['Living room'], base: 749, step: 55, size: [205, 92, 82], soft: SOFT, features: ['cosy', 'hosting'], intro: 'A three-seat sofa with a deep seat and supportive cushions.' },
  { type: 'Armchair', category: 'Seating', rooms: ['Living room', 'Bedroom'], base: 329, step: 28, size: [78, 84, 88], soft: SOFT, features: ['cosy', 'reading'], intro: 'A generous armchair to sink into at the end of the day.' },
  { type: 'Dining Chair', category: 'Seating', rooms: ['Dining room'], base: 79, step: 11, size: [46, 52, 82], soft: SOFT, features: ['hosting'], intro: 'A comfortable dining chair with a padded seat and a supportive back.' },
  { type: 'Office Chair', category: 'Seating', rooms: ['Home office'], base: 139, step: 19, size: [62, 60, 98], soft: SOFT, features: ['work-from-home'], intro: 'A swivel chair with adjustable height for long working days.' },
  { type: 'Bar Stool', category: 'Seating', rooms: ['Dining room'], base: 69, step: 9, size: [40, 42, 74], soft: SOFT, features: ['small-space', 'hosting'], intro: 'A counter-height stool with a foot rail and a padded top.' },
  { type: 'Coffee Table', category: 'Tables', rooms: ['Living room'], base: 149, step: 21, size: [110, 60, 42], features: ['hosting'], intro: 'A low table with space for books, mugs and a plant.' },
  { type: 'Dining Table', category: 'Tables', rooms: ['Dining room'], base: 379, step: 45, size: [180, 90, 75], features: ['family', 'hosting'], intro: 'A sturdy table that seats six in comfort.' },
  { type: 'Desk', category: 'Tables', rooms: ['Home office'], base: 189, step: 24, size: [120, 60, 75], features: ['work-from-home'], intro: 'A practical desk with a drawer and room for a monitor.' },
  { type: 'Bedside Table', category: 'Tables', rooms: ['Bedroom'], base: 79, step: 10, size: [45, 40, 55], features: ['small-space', 'storage'], intro: 'A bedside table with a drawer for the things you reach for at night.' },
  { type: 'Bed', category: 'Bedroom', rooms: ['Bedroom'], base: 449, step: 48, size: [160, 212, 110], soft: SOFT, features: ['cosy'], intro: 'A king-size bed with a padded headboard and sprung slats.' },
  { type: 'Wardrobe', category: 'Storage', rooms: ['Bedroom'], base: 429, step: 42, size: [120, 60, 200], features: ['storage', 'family'], intro: 'A two-door wardrobe with a hanging rail and an upper shelf.' },
  { type: 'Bookcase', category: 'Storage', rooms: ['Living room', 'Home office'], base: 159, step: 22, size: [85, 32, 185], features: ['storage', 'reading'], intro: 'An open bookcase with four roomy shelves.' },
  { type: 'Sideboard', category: 'Storage', rooms: ['Living room', 'Dining room', 'Hallway'], base: 329, step: 36, size: [150, 42, 78], features: ['storage', 'hosting'], intro: 'A long sideboard with cupboards for tableware and clutter.' },
  { type: 'Floor Lamp', category: 'Lighting', rooms: ['Living room', 'Bedroom', 'Home office'], base: 69, step: 12, size: [40, 40, 155], soft: ['linen', 'cotton'], features: ['reading', 'cosy', 'small-space'], intro: 'A floor lamp with a shade that softens and directs the light.' },
  { type: 'Rug', category: 'Decor', rooms: ['Living room', 'Bedroom'], base: 89, step: 17, size: [230, 160, 1], soft: ['wool', 'cotton'], features: ['cosy'], intro: 'A woven rug that warms up hard floors and quietens a room.' },
  { type: 'Mirror', category: 'Decor', rooms: ['Hallway', 'Bedroom'], base: 59, step: 9, size: [60, 4, 90], features: ['small-space'], intro: 'A framed wall mirror that brings more light into a room.' },
];

export const PRODUCT_TYPES = TYPES.map((t) => t.type);
export const CATEGORIES = [...new Set(TYPES.map((t) => t.category))];
export const RANGE_NAMES = RANGES.map((r) => r.name);
export const MATERIALS = ['oak', 'walnut', 'ash', 'painted', ...SOFT];
export const defaultsForType = (type) => TYPES.find((t) => t.type === type) ?? TYPES[0];

export const slugify = (text) =>
  text.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** Text alternative for a product picture, for example "Green velvet sofa with walnut legs". */
export function describePicture({ type, colour, material, wood }) {
  const noun = type.toLowerCase();
  const sentence = SOFT.includes(material)
    ? `${colour} ${material} ${noun}${noun === 'rug' ? ' with a woven border' : ` with ${wood} details`}`
    : `${material === 'painted' ? 'painted wood' : material} ${noun} with ${colour} accents`;
  return `Illustration of a ${sentence}`.replace(/\ba (?=[aeiou])/, 'an ');
}

function buildProduct(type, typeIndex, range, rangeIndex) {
  const colourNames = Object.keys(COLOURS);
  const colour = colourNames[(rangeIndex * 3 + typeIndex * 7) % colourNames.length];
  const material = type.soft ? type.soft[(rangeIndex + typeIndex) % type.soft.length] : range.wood;
  const tier = (rangeIndex * 4 + typeIndex) % 15;
  const scale = 0.88 + ((rangeIndex * 2 + typeIndex) % 5) * 0.06;
  const [width, depth, height] = type.size.map((n) => Math.max(1, Math.round(n * scale)));

  const features = new Set(type.features);
  if (scale < 0.9) features.add('small-space');
  if (material === 'leather' || material === 'painted') features.add('easy-clean').add('family');
  if (['mustard', 'red', 'pink'].includes(colour)) features.add('statement');

  const finish = type.soft ? `Finished in ${colour} ${material}` : `Made in ${material === 'painted' ? 'painted wood' : material} with ${colour} accents`;
  const product = {
    id: slugify(`${range.name}-${type.type}`),
    name: `${range.name} ${type.type}`,
    type: type.type,
    category: type.category,
    rooms: type.rooms,
    colour,
    material,
    wood: range.wood,
    style: range.style,
    features: [...features],
    price: type.base + tier * type.step,
    stock: (rangeIndex * 5 + typeIndex * 3 + 6) % 17,
    width,
    depth,
    height,
    variant: rangeIndex % 3,
    image: '',
    description: `${type.intro} ${range.note} ${finish}.`,
  };
  return { ...product, imageAlt: describePicture(product) };
}

export const buildCatalogue = () =>
  RANGES.flatMap((range, r) => TYPES.map((type, t) => buildProduct(type, t, range, r)));
