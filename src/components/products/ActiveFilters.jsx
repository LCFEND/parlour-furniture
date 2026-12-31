import { useVoice } from '../../context/VoiceContext.jsx';
import { FEATURES } from '../../data/catalogue.js';
import { EMPTY_FILTERS, LIST_KEYS } from '../../utils/filters.js';
import { capitalise, money } from '../../utils/format.js';

/** Removable chips. Marigold chips were switched on by voice. */
export default function ActiveFilters({ filters, onChange }) {
  const { voiceFilters } = useVoice();
  const chips = [];
  if (filters.q) chips.push({ id: `q:${filters.q}`, label: `“${filters.q}”`, change: { q: '' } });
  for (const key of LIST_KEYS) {
    for (const value of filters[key]) {
      chips.push({ id: `${key}:${value}`, label: FEATURES[value] ?? capitalise(value), change: { [key]: filters[key].filter((v) => v !== value) } });
    }
  }
  if (filters.min != null) chips.push({ id: `min:${filters.min}`, label: `Over ${money(filters.min)}`, change: { min: null } });
  if (filters.max != null) chips.push({ id: `max:${filters.max}`, label: `Under ${money(filters.max)}`, change: { max: null } });
  if (filters.inStock) chips.push({ id: 'inStock:true', label: 'In stock', change: { inStock: false } });
  if (!chips.length) return null;

  return (
    <ul className="chips" aria-label="Active filters">
      {chips.map(({ id, label, change }) => (
        <li key={id}>
          <button type="button" className="chip" data-voice={voiceFilters.includes(id)} onClick={() => onChange(change)} aria-label={`Remove ${label} filter`}>
            {label} <span aria-hidden="true">×</span>
          </button>
        </li>
      ))}
      <li><button type="button" className="link-button" onClick={() => onChange({ ...EMPTY_FILTERS, sort: filters.sort })}>Clear all</button></li>
    </ul>
  );
}
