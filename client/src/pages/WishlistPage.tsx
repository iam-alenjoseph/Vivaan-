import React, { useEffect, useState } from 'react';
import { Heart } from 'lucide-react';
import { api } from '../lib/api';
import type { Product } from '../types';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { QuickViewModal } from '../components/QuickViewModal';
import { EmptyState } from '../components/EmptyState';
import { ProductGridSkeleton } from '../components/LoadingSkeleton';
import { setPageSEO } from '../lib/seo';

export const WishlistPage: React.FC = () => {
  const { wishlistIds } = useStore();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  useEffect(() => {
    setPageSEO('My Wishlist');
    if (!wishlistIds.length) {
      setProducts([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    api<{ products: Product[] }>(`/api/products-by-ids?ids=${wishlistIds.join(',')}`)
      .then((res) => setProducts(res.products))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, [wishlistIds]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold text-[#17203A] sm:text-4xl">
          My Wishlist ({products.length})
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Your saved favourite 4×4 electric jeeps and ride-on models.
        </p>
      </div>

      {loading ? (
        <ProductGridSkeleton count={4} />
      ) : products.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="Your wishlist is empty"
          description="Tap the heart icon on any ride-on jeep to save it here for birthday gifting or later comparison."
          actionLabel="Explore Collection"
          actionTo="/shop"
        />
      ) : (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-6">
          {products.map((product, idx) => (
            <ProductCard
              key={product.id}
              product={product}
              index={idx}
              onQuickView={setQuickViewProduct}
            />
          ))}
        </div>
      )}

      <QuickViewModal product={quickViewProduct} onClose={() => setQuickViewProduct(null)} />
    </div>
  );
};
