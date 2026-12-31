import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import PriceCell from '../../components/account/PriceCell.jsx';
import ProductPicture from '../../components/products/ProductPicture.jsx';
import ConfirmDialog from '../../components/ui/ConfirmDialog.jsx';
import { useProducts } from '../../context/ProductsContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { useVoiceScreen } from '../../context/VoiceContext.jsx';
import { money, plural } from '../../utils/format.js';

const PER_PAGE = 20;

export default function AdminProducts() {
  const { products, updateProduct, deleteProduct, resetProducts } = useProducts();
  const toast = useToast();
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [deleting, setDeleting] = useState(null);
  const [resetting, setResetting] = useState(false);

  const matches = useMemo(() => products.filter((p) => p.name.toLowerCase().includes(query.trim().toLowerCase())), [products, query]);
  const pages = Math.max(1, Math.ceil(matches.length / PER_PAGE));
  const current = Math.min(page, pages);
  const visible = useMemo(() => matches.slice((current - 1) * PER_PAGE, current * PER_PAGE), [matches, current]);
  useVoiceScreen({ visible });

  const attempt = async (action, message) => {
    try {
      await action();
      toast(message);
      return true;
    } catch (error) {
      toast(error.message);
      return false;
    }
  };

  return (
    <>
      <div className="admin-head">
        <h1>Products</h1>
        <p role="status">{plural(matches.length, 'product')}</p>
        <Link className="button" to="/admin/products/new">Add product</Link>
        <button type="button" className="button button--quiet" onClick={() => setResetting(true)}>Reset demo products</button>
      </div>
      <label className="field"><span data-label>Search products</span><input type="search" value={query} onChange={(e) => { setQuery(e.target.value); setPage(1); }} /></label>

      <table className="table table--stack">
        <thead><tr><th>Product</th><th>Price</th><th>Stock</th><th>Actions</th></tr></thead>
        <tbody>
          {visible.map((p) => (
            <tr key={p.id}>
              <td><div className="table__product"><ProductPicture product={p} /><Link to={`/product/${p.id}`}>{p.name}</Link></div></td>
              <td data-label-text="Price"><PriceCell product={p} onSave={(price) => attempt(() => updateProduct(p.id, { price }), `${p.name} is now ${money(price)}.`)} /></td>
              <td data-label-text="Stock">{p.stock || <span className="field__error">None</span>}</td>
              <td>
                <div className="row">
                  <Link to={`/admin/products/${p.id}`} aria-label={`Edit ${p.name}`}>Edit</Link>
                  <button type="button" className="link-button link-button--danger" onClick={() => setDeleting(p)} aria-label={`Delete ${p.name}`}>Delete</button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {!matches.length && <p>No product names contain “{query}”.</p>}
      {pages > 1 && (
        <nav className="pagination" aria-label="Pages">
          <button type="button" className="button button--quiet" disabled={current === 1} onClick={() => setPage(current - 1)}>Previous page</button>
          <span>Page {current} of {pages}</span>
          <button type="button" className="button button--quiet" disabled={current === pages} onClick={() => setPage(current + 1)}>Next page</button>
        </nav>
      )}

      <ConfirmDialog open={Boolean(deleting)} title="Delete this product?" confirmLabel="Delete product" onCancel={() => setDeleting(null)}
        onConfirm={() => { attempt(() => deleteProduct(deleting.id), `${deleting.name} deleted.`); setDeleting(null); }}>
        {deleting?.name} will be removed from the shop. Past orders keep their details.
      </ConfirmDialog>
      <ConfirmDialog open={resetting} title="Reset demo products?" confirmLabel="Reset products" onCancel={() => setResetting(false)}
        onConfirm={() => { attempt(resetProducts, 'The original products are back.'); setResetting(false); }}>
        This brings back the original 240 products and removes every change you have made to them.
      </ConfirmDialog>
    </>
  );
}
