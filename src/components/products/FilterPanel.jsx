import { COLOURS, FEATURES, MATERIALS, PRODUCT_TYPES, ROOMS, STYLES } from '../../data/catalogue.js';
import { capitalise } from '../../utils/format.js';

const GROUPS = [
  { key: 'type', title: 'Type', options: PRODUCT_TYPES },
  { key: 'room', title: 'Room', options: ROOMS },
  { key: 'colour', title: 'Colour', options: Object.keys(COLOURS) },
  { key: 'material', title: 'Material', options: MATERIALS },
  { key: 'style', title: 'Style', options: STYLES },
  { key: 'feature', title: 'Good for', options: Object.keys(FEATURES) },
];

export default function FilterPanel({ filters, onChange }) {
  const toggle = (key, value) => {
    const list = filters[key];
    onChange({ [key]: list.includes(value) ? list.filter((v) => v !== value) : [...list, value] });
  };
  const setPrice = (key) => (event) => onChange({ [key]: event.target.value === '' ? null : Number(event.target.value) });

  return (
    <div className="filters">
      <fieldset className="filters__price">
        <legend>Price</legend>
        <label><span data-label>Minimum price</span><input type="number" min="0" inputMode="numeric" value={filters.min ?? ''} onChange={setPrice('min')} /></label>
        <label><span data-label>Maximum price</span><input type="number" min="0" inputMode="numeric" value={filters.max ?? ''} onChange={setPrice('max')} /></label>
      </fieldset>
      <label className="check">
        <input type="checkbox" checked={filters.inStock} onChange={(e) => onChange({ inStock: e.target.checked })} />
        <span data-label>In stock only</span>
      </label>
      {GROUPS.map(({ key, title, options }) => (
        <details key={key} open={key === 'type' || filters[key].length > 0}>
          <summary>{title}</summary>
          {options.map((value) => (
            <label key={value} className="check">
              <input type="checkbox" checked={filters[key].includes(value)} onChange={() => toggle(key, value)} />
              {key === 'colour' && <span className="swatch" style={{ background: COLOURS[value] }} />}
              <span data-label>{FEATURES[value] ?? capitalise(value)}</span>
            </label>
          ))}
        </details>
      ))}
    </div>
  );
}
