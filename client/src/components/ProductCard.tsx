import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, ShoppingBag, Eye } from 'lucide-react';
import type { Product } from '../types';
import { useCart } from '../context/CartContext';
import { useStore } from '../context/StoreContext';
import { formatINR, colorNameToHex } from '../lib/format';
import { RatingStars } from './RatingStars';

interface ProductCardProps {
  product: Product;
  index?: number;
  onQuickView?: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  index = 0,
  onQuickView,
}) => {
  const { addToCart } = useCart();
  const { isWishlisted, toggleWishlist } = useStore();
  const wishlisted = isWishlisted(product.id);
  const outOfStock = product.stock <= 0;

  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.38, delay: Math.min(index * 0.045, 0.25), ease: 'easeOut' }}
      className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-orange-100/80 bg-white shadow-toy transition-all duration-300 hover:-translate-y-1.5 hover:border-orange-200 hover:shadow-toy-hover"
    >
      {/* Image stage — crisp full framing for catalog sheets */}
      <div className="relative aspect-[4/4.3] overflow-hidden bg-gradient-to-b from-[#FFF9F2] to-[#FFFFFF]">
        <Link to={`/product/${product.slug}`} className="block h-full w-full">
          <img
            src={product.images[0]}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.06]"
          />
        </Link>

        {/* Badges */}
        <div className="pointer-events-none absolute left-2 top-2 flex flex-col gap-1 sm:left-3 sm:top-3 sm:gap-1.5">
          {product.discount_percent > 0 && (
            <span className="rounded-full bg-[#FF5E3A] px-2 py-0.5 text-[10px] font-extrabold tracking-tight text-white shadow-sm sm:px-2.5 sm:py-1 sm:text-[11px]">
              -{product.discount_percent}%
            </span>
          )}
          {product.is_new_arrival && !outOfStock && (
            <span className="rounded-full bg-[#0EA5A4] px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white shadow-sm sm:px-2.5 sm:text-[10px]">
              New
            </span>
          )}
          {product.is_trending && product.discount_percent === 0 && (
            <span className="rounded-full bg-[#FFC93C] px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wider text-[#17203A] shadow-sm sm:px-2.5 sm:text-[10px]">
              Hot
            </span>
          )}
        </div>

        {/* Wishlist toggle */}
        <button
          type="button"
          onClick={() => toggleWishlist(product.id, product.name)}
          aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          className={`absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full shadow-md backdrop-blur-md transition-all active:scale-90 sm:right-3 sm:top-3 sm:h-9 sm:w-9 ${
            wishlisted
              ? 'bg-rose-500 text-white'
              : 'bg-white/90 text-slate-600 hover:bg-white hover:text-rose-500'
          }`}
        >
          <Heart size={15} className={wishlisted ? 'fill-white' : ''} />
        </button>

        {/* Sliding quick-view dock */}
        <div className="absolute inset-x-3 bottom-3 flex translate-y-4 justify-center opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
          {onQuickView ? (
            <button
              type="button"
              onClick={() => onQuickView(product)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#17203A]/90 px-4 py-2 text-xs font-bold text-white shadow-lg backdrop-blur-sm transition hover:bg-[#FF5E3A]"
            >
              <Eye size={13} />
              Quick View
            </button>
          ) : (
            <Link
              to={`/product/${product.slug}`}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#17203A]/90 px-4 py-2 text-xs font-bold text-white shadow-lg backdrop-blur-sm transition hover:bg-[#FF5E3A]"
            >
              <Eye size={13} />
              View Details
            </Link>
          )}
        </div>

        {outOfStock && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/70 backdrop-blur-[1px]">
            <span className="rounded-full bg-[#17203A] px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-white">
              Out of Stock
            </span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <div className="flex items-center justify-between gap-1.5 text-[10px] font-bold uppercase tracking-wide text-slate-400 sm:gap-2 sm:text-[11px]">
          <span className="truncate">{product.brand}{product.sku ? ` • ${product.sku}` : ''}</span>
          <span className="hidden shrink-0 rounded-full bg-orange-50 px-2 py-0.5 text-[10px] font-bold text-[#FF5E3A] sm:inline">
            {product.age_group}
          </span>
        </div>

        <Link
          to={`/product/${product.slug}`}
          className="mt-1.5 line-clamp-2 font-display text-[13.5px] font-semibold leading-snug text-[#17203A] transition-colors hover:text-[#FF5E3A] sm:text-base"
        >
          {product.name}
        </Link>

        <div className="mt-1.5 flex flex-wrap items-center justify-between gap-x-2 gap-y-1 sm:mt-2">
          <RatingStars rating={product.rating_avg} count={product.review_count} size={12} />
          {!outOfStock && product.stock <= 5 && (
            <span className="text-[10px] font-bold text-amber-600 sm:text-[11px]">Only {product.stock} left</span>
          )}
        </div>

        {/* Color swatches */}
        {product.colors.length > 0 && (
          <div className="mt-2 flex items-center gap-1 sm:mt-2.5 sm:gap-1.5">
            {product.colors.slice(0, 4).map((col) => (
              <span
                key={col}
                title={col}
                className="h-3 w-3 rounded-full border border-white shadow-sm ring-1 ring-slate-200 sm:h-3.5 sm:w-3.5"
                style={{ backgroundColor: colorNameToHex(col) }}
              />
            ))}
            {product.colors.length > 4 && (
              <span className="text-[10px] font-semibold text-slate-400">
                +{product.colors.length - 4}
              </span>
            )}
          </div>
        )}

        <div className="mt-auto flex flex-wrap items-end justify-between gap-2 pt-3 sm:flex-nowrap sm:pt-3.5">
          <div className="flex min-w-0 flex-col">
            <span className="text-[15px] font-extrabold leading-none text-[#17203A] sm:text-lg">
              {formatINR(product.effective_price)}
            </span>
            {product.discount_price && (
              <span className="mt-0.5 text-[11px] font-medium text-slate-400 line-through sm:mt-1 sm:text-xs">
                {formatINR(product.price)}
              </span>
            )}
          </div>

          <button
            type="button"
            disabled={outOfStock}
            onClick={() => addToCart(product, 1, product.colors[0], true)}
            className={`inline-flex shrink-0 items-center gap-1 rounded-full px-3 py-2 text-[11px] font-bold transition active:scale-95 sm:gap-1.5 sm:px-4 sm:py-2.5 sm:text-xs ${
              outOfStock
                ? 'cursor-not-allowed bg-slate-100 text-slate-400'
                : 'bg-[#17203A] text-white hover:bg-[#FF5E3A] hover:shadow-md hover:shadow-[#FF5E3A]/25'
            }`}
          >
            <ShoppingBag size={13} />
            <span>Add</span>
          </button>
        </div>
      </div>
    </motion.article>
  );
};
