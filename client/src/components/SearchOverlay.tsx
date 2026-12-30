import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Search, X, ArrowRight, Loader2 } from 'lucide-react';
import { api } from '../lib/api';
import type { Product } from '../types';
import { formatINR } from '../lib/format';

interface SearchOverlayProps {
  open: boolean;
  onClose: () => void;
}

export const SearchOverlay: React.FC<SearchOverlayProps> = ({ open, onClose }) => {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults([]);
      return;
    }
    const timer = window.setTimeout(async () => {
      setLoading(true);
      try {
        const res = await api<{ products: Product[] }>(
          `/api/products?search=${encodeURIComponent(trimmed)}&limit=6`
        );
        setResults(res.products);
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 220);
    return () => window.clearTimeout(timer);
  }, [query, open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    onClose();
    navigate(q ? `/shop?search=${encodeURIComponent(q)}` : '/shop');
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-[#17203A]/50 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, y: -24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed inset-x-4 top-6 z-50 mx-auto max-w-2xl overflow-hidden rounded-3xl bg-white shadow-2xl sm:top-16"
          >
            <form onSubmit={handleSubmit} className="flex items-center gap-3 border-b border-slate-100 px-5 py-4">
              <Search size={20} className="shrink-0 text-[#FF5E3A]" />
              <input
                autoFocus
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search 4×4 jeeps, teddy bears, building blocks, brands..."
                className="flex-1 bg-transparent text-base font-medium text-[#17203A] placeholder:text-slate-400 focus:outline-none"
              />
              {loading && <Loader2 size={18} className="animate-spin text-slate-400" />}
              <button
                type="button"
                onClick={onClose}
                aria-label="Close search"
                className="rounded-full bg-slate-100 p-1.5 text-slate-500 hover:bg-slate-200"
              >
                <X size={16} />
              </button>
            </form>

            <div className="max-h-[60vh] overflow-y-auto p-4">
              {query.trim().length < 2 ? (
                <div className="py-4">
                  <p className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">
                    Popular Searches
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {['4x4 Jeep', 'Police Jeep', 'Excavator', 'Baybee', 'Montessori', 'Teddy Bear', 'Scooter'].map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => setQuery(tag)}
                        className="rounded-full bg-orange-50 px-3.5 py-1.5 text-xs font-bold text-[#FF5E3A] transition hover:bg-[#FF5E3A] hover:text-white"
                      >
                        {tag}
                      </button>
                    ))}
                  </div>
                </div>
              ) : results.length === 0 && !loading ? (
                <p className="py-8 text-center text-sm text-slate-500">
                  No toys found matching “<strong>{query}</strong>”. Try another keyword!
                </p>
              ) : (
                <div className="space-y-2">
                  {results.map((p) => (
                    <Link
                      key={p.id}
                      to={`/product/${p.slug}`}
                      onClick={onClose}
                      className="flex items-center gap-3 rounded-2xl p-2 transition hover:bg-orange-50/70"
                    >
                      <img
                        src={p.images[0]}
                        alt={p.name}
                        className="h-14 w-14 rounded-xl object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold text-[#17203A]">{p.name}</p>
                        <p className="text-xs text-slate-500">
                          {p.brand} • {p.category_name}
                        </p>
                      </div>
                      <span className="shrink-0 text-sm font-extrabold text-[#FF5E3A]">
                        {formatINR(p.effective_price)}
                      </span>
                    </Link>
                  ))}
                  <button
                    type="submit"
                    className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-2xl bg-[#17203A] py-3 text-sm font-bold text-white transition hover:bg-[#FF5E3A]"
                  >
                    See all results for “{query}”
                    <ArrowRight size={15} />
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
