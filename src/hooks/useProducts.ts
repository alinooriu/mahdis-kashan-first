/**
 * useProducts — fetches products from /api/products (WooCommerce via Worker).
 * Falls back to the local CARPETS constant if the API is unreachable
 * (e.g. pure front-end dev without a worker running).
 */
import {useEffect, useState, useCallback} from 'react';
import {CARPETS} from '../data/carpets';
import type {Carpet} from '../types/carpet';

interface UseProductsOptions {
  category?: string;
  search?: string;
}

interface UseProductsResult {
  products: Carpet[];
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

export function useProducts(opts: UseProductsOptions = {}): UseProductsResult {
  const [products, setProducts] = useState<Carpet[]>([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState<string | null>(null);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const qs = new URLSearchParams();
      if (opts.category && opts.category !== 'همه') qs.set('category', opts.category);
      if (opts.search) qs.set('search', opts.search);
      qs.set('per_page', '50');

      const res = await fetch(`/api/products?${qs.toString()}`);

      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      const data = (await res.json()) as {products?: Carpet[]; error?: string};

      if (data.error) throw new Error(data.error);
      if (!data.products?.length) throw new Error('no_products');

      setProducts(data.products);
    } catch (err) {
      /* Fallback to local static data */
      console.warn('[useProducts] API unavailable, using local data:', err);
      let local = CARPETS;
      if (opts.category && opts.category !== 'همه') {
        local = local.filter((c) => c.category === opts.category);
      }
      if (opts.search) {
        const q = opts.search.toLowerCase();
        local = local.filter(
          (c) =>
            c.titlePrefix.toLowerCase().includes(q) ||
            c.titleSuffix.toLowerCase().includes(q) ||
            c.category.toLowerCase().includes(q)
        );
      }
      setProducts(local);
      /* Don't surface error to user since fallback worked */
    } finally {
      setLoading(false);
    }
  }, [opts.category, opts.search]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  return {products, loading, error, refetch: fetchProducts};
}
