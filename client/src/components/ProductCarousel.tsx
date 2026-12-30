import React, { useRef, useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Product } from '../types';
import { ProductCard } from './ProductCard';

interface ProductCarouselProps {
  badge?: string;
  title: string;
  subtitle?: string;
  products: Product[];
  viewAllTo?: string;
  viewAllLabel?: string;
  onQuickView?: (product: Product) => void;
}

export const ProductCarousel: React.FC<ProductCarouselProps> = ({
  badge,
  title,
  subtitle,
  products,
  viewAllTo,
  viewAllLabel = 'View All',
  onQuickView,
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);

  const checkScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    setCanPrev(el.scrollLeft > 8);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 8);
  };

  useEffect(() => {
    checkScroll();
    window.addEventListener('resize', checkScroll);
    return () => window.removeEventListener('resize', checkScroll);
  }, [products]);

  const slide = (dir: -1 | 1) => {
    const el = scrollRef.current;
    if (!el) return;
    const distance = Math.max(300, Math.round(el.clientWidth * 0.8));
    el.scrollBy({ left: dir * distance, behavior: 'smooth' });
  };

  if (!products.length) return null;

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          {badge && (
            <span className="inline-block rounded-full bg-orange-100/80 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#FF5E3A]">
              {badge}
            </span>
          )}
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#17203A] sm:text-4xl">
            {title}
          </h2>
          {subtitle && (
            <p className="mt-1 text-sm text-slate-600 sm:text-base">{subtitle}</p>
          )}
        </div>

        <div className="flex items-center gap-2.5">
          {viewAllTo && (
            <Link
              to={viewAllTo}
              className="mr-1 inline-flex items-center gap-1.5 rounded-full border border-orange-200 bg-white px-4 py-2 text-xs font-bold text-[#17203A] transition hover:border-[#FF5E3A] hover:text-[#FF5E3A]"
            >
              {viewAllLabel}
              <ArrowRight size={13} />
            </Link>
          )}
          <button
            type="button"
            onClick={() => slide(-1)}
            disabled={!canPrev}
            aria-label={`Scroll ${title} left`}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-[#17203A] shadow-sm transition hover:border-[#FF5E3A] hover:text-[#FF5E3A] disabled:opacity-35 disabled:hover:border-slate-200 disabled:hover:text-[#17203A]"
          >
            <ChevronLeft size={18} />
          </button>
          <button
            type="button"
            onClick={() => slide(1)}
            disabled={!canNext}
            aria-label={`Scroll ${title} right`}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-[#17203A] shadow-sm transition hover:border-[#FF5E3A] hover:text-[#FF5E3A] disabled:opacity-35 disabled:hover:border-slate-200 disabled:hover:text-[#17203A]"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      <div
        ref={scrollRef}
        onScroll={checkScroll}
        className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth pb-4 pt-1 lg:gap-6"
      >
        {products.map((product, idx) => (
          <div
            key={product.id}
            className="w-[78%] shrink-0 snap-start sm:w-[46%] md:w-[31%] lg:w-[23.5%]"
          >
            <ProductCard product={product} index={idx} onQuickView={onQuickView} />
          </div>
        ))}
      </div>
    </section>
  );
};
