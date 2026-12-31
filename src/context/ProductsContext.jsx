import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import * as api from '../api/products.js';

const ProductsContext = createContext(null);
export const useProducts = () => useContext(ProductsContext);

export function ProductsProvider({ children }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    setProducts(await api.listProducts());
    setLoading(false);
  }, []);

  useEffect(() => {
    let active = true;
    api.listProducts().then((list) => {
      if (!active) return;
      setProducts(list);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const value = useMemo(() => {
    const thenReload = (action) => async (...args) => {
      const result = await action(...args);
      await reload();
      return result;
    };
    return {
      products,
      loading,
      reload,
      createProduct: thenReload(api.createProduct),
      updateProduct: thenReload(api.updateProduct),
      deleteProduct: thenReload(api.deleteProduct),
      resetProducts: thenReload(api.resetProducts),
    };
  }, [products, loading, reload]);

  return <ProductsContext value={value}>{children}</ProductsContext>;
}
