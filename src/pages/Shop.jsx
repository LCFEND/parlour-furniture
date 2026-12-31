import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import ActiveFilters from '../components/products/ActiveFilters.jsx';
import FilterPanel from '../components/products/FilterPanel.jsx';
import ProductCard from '../components/products/ProductCard.jsx';
import { useProducts } from '../context/ProductsContext.jsx';
import { useVoiceScreen } from '../context/VoiceContext.jsx';
import { applyFilters, countActive, filtersFromParams, PAGE_SIZE, paramsFromFilters, SORTS } from '../utils/filters.js';
import { plural } from '../utils/format.js';

export default function Shop() {
  const { products, loading } = useProducts();
  const [params, setParams] = useSearchParams();
  const [showFilters, setShowFilters] = useState(false);

  const filters = useMemo(() => filtersFromParams(params), [params]);
  const results = useMemo(() => applyFilters(products, filters), [products, filters]);
  const pages = Math.max(1, Math.ceil(results.length / PAGE_SIZE));
  const page = Math.min(filters.page, pages);
  const visible = useMemo(() => results.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE), [results, page]);
  useVoiceScreen({ visible });

  const change = (changes) => setParams(paramsFromFilters({ ...filters, page: 1, ...changes }));
  const goToPage = (next) => {
    change({ page: next });
    window.scrollTo(0, 0);
  };
  const active = countActive(filters);

  return (
    <div className="page shop">
      <div className="shop__head">
        <h1>All furniture</h1>
        <p role="status">{loading ? 'Loading products…' : plural(results.length, 'product')}</p>
        <button type="button" className="button button--quiet shop__toggle" aria-expanded={showFilters} aria-controls="filters" onClick={() => setShowFilters(!showFilters)}>
          Filters{active > 0 && ` (${active})`}
        </button>
        <label className="shop__sort">
          <span data-label>Sort by</span>
          <select value={filters.sort} onChange={(e) => change({ sort: e.target.value })}>
            {Object.entries(SORTS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
      </div>
      <ActiveFilters filters={filters} onChange={change} />

      <div className="shop__body">
        <aside id="filters" className="shop__filters" data-open={showFilters} aria-label="Filters">
          <FilterPanel filters={filters} onChange={change} />
          <button type="button" className="button shop__apply" onClick={() => setShowFilters(false)}>Show {plural(results.length, 'product')}</button>
        </aside>
        <section aria-label="Products">
          {!loading && !results.length && (
            <div className="message">
              <h2>Nothing fits all of that</h2>
              <p>Remove a filter above to see more.</p>
            </div>
          )}
          <ul className="grid">{visible.map((p) => <ProductCard key={p.id} product={p} />)}</ul>
          {pages > 1 && (
            <nav className="pagination" aria-label="Pages">
              <button type="button" className="button button--quiet" disabled={page === 1} onClick={() => goToPage(page - 1)}>Previous page</button>
              <span>Page {page} of {pages}</span>
              <button type="button" className="button button--quiet" disabled={page === pages} onClick={() => goToPage(page + 1)}>Next page</button>
            </nav>
          )}
        </section>
      </div>
    </div>
  );
}
