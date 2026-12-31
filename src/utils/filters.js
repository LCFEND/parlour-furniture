/** Filters live in the URL, so every search can be bookmarked, shared and undone with Back. */
export const LIST_KEYS = ['type', 'room', 'colour', 'material', 'style', 'feature'];
export const PAGE_SIZE = 24;

export const SORTS = {
  featured: 'Featured',
  'price-asc': 'Price: low to high',
  'price-desc': 'Price: high to low',
  name: 'Name: A to Z',
};

export const EMPTY_FILTERS = {
  q: '', type: [], room: [], colour: [], material: [], style: [], feature: [],
  min: null, max: null, inStock: false, sort: 'featured', page: 1,
};

const positive = (value) => (value !== null && value !== '' && Number(value) >= 0 ? Number(value) : null);

export function filtersFromParams(params) {
  const filters = { ...EMPTY_FILTERS, q: params.get('q') ?? '' };
  for (const key of LIST_KEYS) filters[key] = params.get(key)?.split(',').filter(Boolean) ?? [];
  filters.min = positive(params.get('min'));
  filters.max = positive(params.get('max'));
  filters.inStock = params.get('inStock') === '1';
  filters.sort = SORTS[params.get('sort')] ? params.get('sort') : 'featured';
  filters.page = Math.max(1, Math.floor(Number(params.get('page'))) || 1);
  return filters;
}

export function paramsFromFilters(filters) {
  const params = new URLSearchParams();
  if (filters.q) params.set('q', filters.q);
  for (const key of LIST_KEYS) if (filters[key]?.length) params.set(key, filters[key].join(','));
  if (filters.min != null) params.set('min', filters.min);
  if (filters.max != null) params.set('max', filters.max);
  if (filters.inStock) params.set('inStock', '1');
  if (filters.sort && filters.sort !== 'featured') params.set('sort', filters.sort);
  if (filters.page > 1) params.set('page', filters.page);
  return params;
}

const overlaps = (wanted, actual) => !wanted.length || wanted.some((value) => actual.includes(value));

export function applyFilters(products, filters) {
  const words = filters.q.toLowerCase().split(/\s+/).filter(Boolean);
  const matches = products.filter((p) => {
    const text = `${p.name} ${p.description} ${p.colour} ${p.material} ${p.style}`.toLowerCase();
    return (
      words.every((word) => text.includes(word)) &&
      overlaps(filters.type, [p.type]) &&
      overlaps(filters.room, p.rooms) &&
      overlaps(filters.colour, [p.colour]) &&
      overlaps(filters.material, [p.material]) &&
      overlaps(filters.style, [p.style]) &&
      filters.feature.every((f) => p.features.includes(f)) &&
      (filters.min == null || p.price >= filters.min) &&
      (filters.max == null || p.price <= filters.max) &&
      (!filters.inStock || p.stock > 0)
    );
  });
  const sorters = {
    'price-asc': (a, b) => a.price - b.price,
    'price-desc': (a, b) => b.price - a.price,
    name: (a, b) => a.name.localeCompare(b.name),
  };
  return sorters[filters.sort] ? matches.sort(sorters[filters.sort]) : matches;
}

export const countActive = (filters) =>
  LIST_KEYS.reduce((n, key) => n + filters[key].length, 0) +
  (filters.q ? 1 : 0) + (filters.min != null ? 1 : 0) + (filters.max != null ? 1 : 0) + (filters.inStock ? 1 : 0);
