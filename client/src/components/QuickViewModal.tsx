import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { X, ShoppingBag, ArrowRight, Plus, Minus, Heart, CheckCircle2 } from 'lucide-react';
import type { Product } from '../types';
import { useCart } from '../context/CartContext';
import { useStore } from '../context/StoreContext';
import { formatINR, colorNameToHex } from '../lib/format';
import { RatingStars } from './RatingStars';

interface QuickViewModalProps {
  product: Product | null;
  onClose: () => void;
}

export const QuickViewModal: React.FC<QuickViewModalProps> = ({ product, onClose }) => {
  const { addToCart } = useCart();
  const { isWishlisted, toggleWishlist } = useStore();
  const [selectedColor, setSelectedColor] = useState('');
  const [qty, setQty] = useState(1);

  useEffect(() => {
    if (product) {
      setSelectedColor(product.colors[0] || '');
      setQty(1);
    }
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [product, onClose]);

  return (
    <AnimatePresence>
      {product && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-[#17203A]/55 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 18 }}
            transition={{ type: 'spring', damping: 28, stiffness: 320 }}
            className="fixed inset-x-2 bottom-2 top-8 z-50 m-auto flex max-h-[90vh] max-w-4xl flex-col overflow-hidden rounded-[1.75rem] bg-white shadow-2xl sm:inset-4 sm:rounded-[2rem] md:grid md:grid-cols-12"
            role="dialog"
            aria-modal="true"
            aria-label={product.name}
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close quick view"
              className="absolute right-4 top-4 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-slate-600 shadow-md transition hover:bg-slate-100 hover:text-[#17203A]"
            >
              <X size={18} />
            </button>

            {/* Image side */}
            <div className="relative bg-gradient-to-br from-[#FFF7EE] to-slate-50 md:col-span-6">
              <img
                src={product.images[0]}
                alt={product.name}
                className="h-64 w-full object-contain p-3 sm:h-80 md:h-full md:p-4"
              />
              {product.discount_percent > 0 && (
                <span className="absolute left-4 top-4 rounded-full bg-[#FF5E3A] px-3 py-1 text-xs font-extrabold text-white shadow-md">
                  Save {product.discount_percent}%
                </span>
              )}
            </div>

            {/* Info side */}
            <div className="flex flex-1 flex-col overflow-y-auto p-6 md:col-span-6 md:p-8">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#FF5E3A]">
                <span>{product.brand}</span>
                <span className="text-slate-300">•</span>
                <span className="text-slate-500">{product.sku || product.category_name}</span>
              </div>

              <h2 className="mt-1.5 font-display text-2xl font-bold leading-snug text-[#17203A]">
                {product.name}
              </h2>

              <div className="mt-2 flex flex-wrap items-center gap-3">
                <RatingStars rating={product.rating_avg} count={product.review_count} size={15} />
                <span className="rounded-full bg-orange-50 px-2.5 py-0.5 text-[11px] font-bold text-[#FF5E3A]">
                  Age {product.age_group}
                </span>
              </div>

              <div className="mt-4 flex items-baseline gap-2.5">
                <span className="text-3xl font-extrabold text-[#17203A]">
                  {formatINR(product.effective_price)}
                </span>
                {product.discount_price && (
                  <span className="text-base font-semibold text-slate-400 line-through">
                    {formatINR(product.price)}
                  </span>
                )}
              </div>

              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                {product.short_description}
              </p>

              {/* Key specs mini grid */}
              {Object.keys(product.specifications).length > 0 && (
                <div className="mt-4 grid grid-cols-2 gap-2">
                  {Object.entries(product.specifications)
                    .slice(0, 4)
                    .map(([k, v]) => (
                      <div
                        key={k}
                        className="rounded-xl border border-slate-100 bg-slate-50/70 px-3 py-2"
                      >
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          {k}
                        </p>
                        <p className="truncate text-xs font-bold text-[#17203A]">{v}</p>
                      </div>
                    ))}
                </div>
              )}

              {/* Color selector */}
              {product.colors.length > 0 && (
                <div className="mt-4">
                  <p className="mb-2 text-xs font-bold text-[#17203A]">
                    Color: <span className="text-[#FF5E3A]">{selectedColor}</span>
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {product.colors.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setSelectedColor(c)}
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold transition ${
                          selectedColor === c
                            ? 'border-[#17203A] bg-[#17203A] text-white'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                        }`}
                      >
                        <span
                          className="h-3 w-3 rounded-full border border-white/60"
                          style={{ backgroundColor: colorNameToHex(c) }}
                        />
                        {c}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                <CheckCircle2 size={14} />
                {product.stock > 0 ? `In Stock (${product.stock} ready to dispatch)` : 'Out of Stock'}
              </div>

              {/* Controls */}
              <div className="mt-auto flex flex-wrap items-center gap-2.5 pt-5">
                <div className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 p-0.5">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="rounded-full p-2 text-slate-600 hover:bg-white"
                  >
                    <Minus size={14} />
                  </button>
                  <span className="w-8 text-center text-sm font-bold">{qty}</span>
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.min(Math.max(1, product.stock), q + 1))}
                    aria-label="Increase quantity"
                    className="rounded-full p-2 text-slate-600 hover:bg-white"
                  >
                    <Plus size={14} />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={product.stock <= 0}
                  onClick={() => {
                    addToCart(product, qty, selectedColor, true);
                    onClose();
                  }}
                  className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[#FF5E3A] px-5 py-3 text-sm font-bold text-white shadow-lg shadow-[#FF5E3A]/25 transition hover:bg-[#E84824] disabled:bg-slate-200 disabled:text-slate-400"
                >
                  <ShoppingBag size={16} />
                  Add to Cart
                </button>

                <button
                  type="button"
                  onClick={() => toggleWishlist(product.id, product.name)}
                  aria-label="Toggle wishlist"
                  className={`flex h-11 w-11 items-center justify-center rounded-full border transition ${
                    isWishlisted(product.id)
                      ? 'border-rose-500 bg-rose-500 text-white'
                      : 'border-slate-200 text-slate-500 hover:border-rose-200 hover:text-rose-500'
                  }`}
                >
                  <Heart size={18} className={isWishlisted(product.id) ? 'fill-white' : ''} />
                </button>
              </div>

              <Link
                to={`/product/${product.slug}`}
                onClick={onClose}
                className="mt-3 inline-flex items-center justify-center gap-1.5 text-xs font-bold text-[#17203A] transition hover:text-[#FF5E3A]"
              >
                View Full Product Details &amp; Reviews
                <ArrowRight size={13} />
              </Link>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
