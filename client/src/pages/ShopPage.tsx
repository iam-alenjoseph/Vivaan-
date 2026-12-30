import React, { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Search,
  SlidersHorizontal,
  X,
  RotateCcw,
  PackageSearch,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { api } from '../lib/api';
import type { Product } from '../types';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { QuickViewModal } from '../components/QuickViewModal';
import { ProductGridSkeleton } from '../components/LoadingSkeleton';
import { EmptyState } from '../components/EmptyState';
import { formatINR } from '../lib/format';
import { setPageSEO } from '../lib/seo';

interface FilterMeta {
  brands: string[];
  ageGroups: string[];
  minPrice: number;
  maxPrice: number;
}

export const ShopPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { categories } = useStore();
  const [products, setProducts] = useState<Product[]>([]);
  const [meta, setMeta] = useState<FilterMeta>({
    brands: [],
    ageGroups: [],
    minPrice: 0,
    maxPrice: 30000,
  });
  const [pagination, setPagination] = useState({ page: 1, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  const search = searchParams.get('search') || '';
  const category = searchParams.get('category') || '';
  const brand = searchParams.get('brand') || '';
  const age = searchParams.get('age') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const inStock = searchParams.get('inStock') === 'true';
  const sort = searchParams.get('sort') || 'popular';
  const page = Number(searchParams.get('page') || 1);
  const featured = searchParams.get('featured') === 'true';
  const trending = searchParams.get('trending') === 'true';
  const bestseller = searchParams.get('bestseller') === 'true';
  const newArrival = searchParams.get('newArrival') === 'true';

  const [searchDraft, setSearchDraft] = useState(search);

  useEffect(() => {
    setSearchDraft(search);
  }, [search]);

  useEffect(() => {
    setPageSEO('Shop All Ride-On Models', 'Browse, filter and search all 14 genuine 4×4 electric ride-on jeeps & trucks at VIVAAN.');
    api<FilterMeta>('/api/filters').then(setMeta).catch(() => {});
  }, []);

  const updateParam = useCallback(
    (key: string, value: string | null) => {
      const next = new URLSearchParams(searchParams);
      if (!value) next.delete(key);
      else next.set(key, value);
      if (key !== 'page') next.delete('page');
      setSearchParams(next, { replace: true });
    },
    [searchParams, setSearchParams]
  );

  // Debounced search update
  useEffect(() => {
    const t = window.setTimeout(() => {
      if (searchDraft !== search) {
        updateParam('search', searchDraft.trim() || null);
      }
    }, 280);
    return () => window.clearTimeout(t);
  }, [searchDraft, search, updateParam]);

  useEffect(() => {
    setLoading(true);
    const qs = new URLSearchParams();
    if (search) qs.set('search', search);
    if (category) qs.set('category', category);
    if (brand) qs.set('brand', brand);
    if (age) qs.set('age', age);
    if (maxPrice) qs.set('maxPrice', maxPrice);
    if (inStock) qs.set('inStock', 'true');
    if (featured) qs.set('featured', 'true');
    if (trending) qs.set('trending', 'true');
    if (bestseller) qs.set('bestseller', 'true');
    if (newArrival) qs.set('newArrival', 'true');
    qs.set('sort', sort);
    qs.set('page', String(page));
    qs.set('limit', '12');

    api<{ products: Product[]; pagination: { page: number; total: number; totalPages: number } }>(
      `/api/products?${qs.toString()}`
    )
      .then((res) => {
        setProducts(res.products);
        setPagination(res.pagination);
      })
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, [search, category, brand, age, maxPrice, inStock, featured, trending, bestseller, newArrival, sort, page]);

  const clearAll = () => {
    setSearchDraft('');
    setSearchParams(new URLSearchParams(), { replace: true });
  };

  const activeFilterCount =
    (category ? 1 : 0) +
    (brand ? 1 : 0) +
    (age ? 1 : 0) +
    (maxPrice ? 1 : 0) +
    (inStock ? 1 : 0) +
    (search ? 1 : 0) +
    (featured ? 1 : 0) +
    (trending ? 1 : 0) +
    (bestseller ? 1 : 0) +
    (newArrival ? 1 : 0);

  const FilterPanelContent = (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-lg font-bold text-[#17203A]">Filters</h2>
        {activeFilterCount > 0 && (
          <button
            type="button"
            onClick={clearAll}
            className="inline-flex items-center gap-1 text-xs font-bold text-[#FF5E3A] hover:underline"
          >
            <RotateCcw size={12} />
            Clear All
          </button>
        )}
      </div>

      {/* Category */}
      <div>
        <p className="mb-2.5 text-xs font-extrabold uppercase tracking-wider text-slate-400">
          Category
        </p>
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => updateParam('category', null)}
            className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-bold transition ${
              !category
                ? 'bg-[#17203A] text-white'
                : 'text-slate-700 hover:bg-orange-50'
            }`}
          >
            <span>All Categories</span>
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => updateParam('category', cat.slug)}
              className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-bold transition ${
                category === cat.slug
                  ? 'bg-[#FF5E3A] text-white'
                  : 'text-slate-700 hover:bg-orange-50'
              }`}
            >
              <span className="truncate">{cat.name}</span>
              <span className={category === cat.slug ? 'text-white/80' : 'text-slate-400'}>
                {cat.product_count}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Max Price Range */}
      <div>
        <div className="mb-2 flex items-center justify-between">
          <p className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
            Max Price
          </p>
          <span className="text-xs font-extrabold text-[#17203A]">
            {maxPrice ? formatINR(Number(maxPrice)) : 'Any'}
          </span>
        </div>
        <input
          type="range"
          min={5000}
          max={Math.max(25000, Math.ceil(meta.maxPrice / 1000) * 1000)}
          step={1000}
          value={maxPrice ? Number(maxPrice) : Math.max(25000, Math.ceil(meta.maxPrice / 1000) * 1000)}
          onChange={(e) => updateParam('maxPrice', e.target.value)}
          className="w-full accent-[#FF5E3A]"
        />
        <div className="mt-1 flex justify-between text-[10px] font-semibold text-slate-400">
          <span>₹5,000</span>
          <span>{formatINR(Math.max(25000, Math.ceil(meta.maxPrice / 1000) * 1000))}</span>
        </div>
      </div>

      {/* Age Group */}
      <div>
        <p className="mb-2.5 text-xs font-extrabold uppercase tracking-wider text-slate-400">
          Age Group
        </p>
        <div className="flex flex-wrap gap-1.5">
          {meta.ageGroups.map((a) => (
            <button
              key={a}
              type="button"
              onClick={() => updateParam('age', age === a ? null : a)}
              className={`rounded-full px-3 py-1.5 text-[11px] font-bold transition ${
                age === a
                  ? 'bg-[#0EA5A4] text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-orange-50'
              }`}
            >
              {a}
            </button>
          ))}
        </div>
      </div>

      {/* Brand */}
      <div>
        <p className="mb-2.5 text-xs font-extrabold uppercase tracking-wider text-slate-400">
          Brand
        </p>
        <div className="flex flex-wrap gap-1.5">
          {meta.brands.map((b) => (
            <button
              key={b}
              type="button"
              onClick={() => updateParam('brand', brand === b ? null : b)}
              className={`rounded-full px-3 py-1.5 text-[11px] font-bold transition ${
                brand === b
                  ? 'bg-[#4F46E5] text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-orange-50'
              }`}
            >
              {b}
            </button>
          ))}
        </div>
      </div>

      {/* Availability */}
      <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5">
        <span className="text-xs font-bold text-[#17203A]">In Stock Only</span>
        <input
          type="checkbox"
          checked={inStock}
          onChange={(e) => updateParam('inStock', e.target.checked ? 'true' : null)}
          className="h-4 w-4 accent-[#FF5E3A]"
        />
      </label>
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header Banner */}
      <div className="mb-6 rounded-[2rem] border border-orange-100 bg-gradient-to-r from-[#FFF5EB] via-white to-[#EEF2FF] p-6 shadow-toy sm:p-8">
        <span className="inline-block rounded-full bg-white px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#FF5E3A] shadow-xs">
          VIVAAN Showroom
        </span>
        <h1 className="mt-2 font-display text-3xl font-bold text-[#17203A] sm:text-4xl">
          {category
            ? categories.find((c) => c.slug === category)?.name || 'Ride-On Collection'
            : featured
              ? 'Featured Ride-On Models'
              : trending
                ? 'Trending Now'
                : bestseller
                  ? 'Best-Selling Models'
                  : newArrival
                    ? 'New Arrivals'
                    : 'All Electric Ride-On Models'}
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Showing {pagination.total} genuine in-stock {pagination.total === 1 ? 'model' : 'models'} ready for WhatsApp ordering.
        </p>

        {/* Search + Sort Bar */}
        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search
              size={18}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              value={searchDraft}
              onChange={(e) => setSearchDraft(e.target.value)}
              placeholder="Search by model code (MJ136N, ET-601), name, or brand..."
              className="w-full rounded-full border border-orange-200/80 bg-white py-3 pl-11 pr-10 text-sm font-medium text-[#17203A] shadow-xs placeholder:text-slate-400 focus:border-[#FF5E3A] focus:outline-none"
            />
            {searchDraft && (
              <button
                type="button"
                onClick={() => setSearchDraft('')}
                aria-label="Clear search"
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X size={16} />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-3 text-xs font-bold text-[#17203A] shadow-xs lg:hidden"
            >
              <SlidersHorizontal size={15} />
              Filters {activeFilterCount > 0 ? `(${activeFilterCount})` : ''}
            </button>

            <select
              value={sort}
              onChange={(e) => updateParam('sort', e.target.value)}
              aria-label="Sort products"
              className="rounded-full border border-slate-200 bg-white px-4 py-3 text-xs font-bold text-[#17203A] shadow-xs focus:border-[#FF5E3A] focus:outline-none"
            >
              <option value="popular">Sort: Popularity</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="newest">Sort: Newest</option>
              <option value="discount">Biggest Discount</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:col-span-3 lg:block">
          <div className="sticky top-24 rounded-3xl border border-orange-100/80 bg-white p-5 shadow-toy">
            {FilterPanelContent}
          </div>
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-9">
          {loading ? (
            <ProductGridSkeleton count={6} />
          ) : products.length === 0 ? (
            <EmptyState
              icon={PackageSearch}
              title="No matching models found"
              description="Try loosening one of your filters or search for a different code like MJ136N, Police, or Excavator."
              actionLabel="Clear All Filters"
              onAction={clearAll}
            />
          ) : (
            <>
              <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:gap-5">
                {products.map((product, idx) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    index={idx}
                    onQuickView={setQuickViewProduct}
                  />
                ))}
              </div>

              {/* Pagination */}
              {pagination.totalPages > 1 && (
                <div className="mt-10 flex items-center justify-center gap-2">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => updateParam('page', String(page - 1))}
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-[#17203A] disabled:opacity-40"
                  >
                    <ChevronLeft size={18} />
                  </button>
                  {Array.from({ length: pagination.totalPages }).map((_, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => updateParam('page', String(i + 1))}
                      className={`h-10 w-10 rounded-full text-sm font-bold transition ${
                        page === i + 1
                          ? 'bg-[#FF5E3A] text-white shadow-md'
                          : 'border border-slate-200 bg-white text-[#17203A] hover:bg-orange-50'
                      }`}
                    >
                      {i + 1}
                    </button>
                  ))}
                  <button
                    type="button"
                    disabled={page >= pagination.totalPages}
                    onClick={() => updateParam('page', String(page + 1))}
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-[#17203A] disabled:opacity-40"
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile Filters Drawer */}
      <AnimatePresence>
        {mobileFiltersOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileFiltersOpen(false)}
              className="fixed inset-0 z-50 bg-[#17203A]/50 backdrop-blur-xs lg:hidden"
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 320 }}
              className="fixed inset-y-0 left-0 z-50 flex w-[86%] max-w-xs flex-col bg-white p-5 shadow-2xl lg:hidden"
            >
              <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
                <span className="font-display text-lg font-bold text-[#17203A]">
                  Filter Models
                </span>
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(false)}
                  className="rounded-full bg-slate-100 p-1.5 text-slate-600"
                >
                  <X size={18} />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto">{FilterPanelContent}</div>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="mt-4 w-full rounded-full bg-[#FF5E3A] py-3 text-sm font-bold text-white"
              >
                Show {pagination.total} Results
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <QuickViewModal product={quickViewProduct} onClose={() => setQuickViewProduct(null)} />
    </div>
  );
};
