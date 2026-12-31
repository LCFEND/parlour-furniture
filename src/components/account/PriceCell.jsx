import { useState } from 'react';

/** Edit a price in place. Enter saves and Escape cancels. */
export default function PriceCell({ product, onSave }) {
  const [draft, setDraft] = useState(null);
  const changed = draft !== null && Number(draft) !== product.price;

  const save = async (event) => {
    event.preventDefault();
    if (await onSave(Number(draft))) setDraft(null);
  };

  return (
    <form className="price-cell" onSubmit={save}>
      <span aria-hidden="true">£</span>
      <input type="number" min="0.01" step="0.01" required aria-label={`Price of ${product.name}`} value={draft ?? product.price} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => e.key === 'Escape' && setDraft(null)} />
      {changed && <button type="submit" className="button button--small" aria-label={`Save price of ${product.name}`}>Save</button>}
    </form>
  );
}
