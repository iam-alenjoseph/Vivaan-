import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronRight,
  Heart,
  ShoppingBag,
  MessageCircle,
  Share2,
  Plus,
  Minus,
  CheckCircle2,
  ShieldCheck,
  Truck,
  Star,
  ZoomIn,
  X,
  Loader2,
  ArrowLeft,
} from 'lucide-react';
import { api } from '../lib/api';
import type { Product, Review } from '../types';
import { useCart } from '../context/CartContext';
import { useStore } from '../context/StoreContext';
import { RatingStars } from '../components/RatingStars';
import { ProductCard } from '../components/ProductCard';
import { QuickViewModal } from '../components/QuickViewModal';
import {
  formatINR,
  formatDate,
  colorNameToHex,
  buildWhatsAppChatUrl,
} from '../lib/format';
import { setPageSEO } from '../lib/seo';

export const ProductDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const {
    settings,
    isWishlisted,
    toggleWishlist,
    trackRecentlyViewed,
    recentlyViewedIds,
    showToast,
  } = useStore();

  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [related, setRelated] = useState<Product[]>([]);
  const [recentProducts, setRecentProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeImg, setActiveImg] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [selectedColor, setSelectedColor] = useState('');
  const [qty, setQty] = useState(1);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  // Review form
  const [authorName, setAuthorName] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    setActiveImg(0);
    setQty(1);
    api<{ product: Product; reviews: Review[]; related: Product[] }>(`/api/products/${slug}`)
      .then((res) => {
        setProduct(res.product);
        setReviews(res.reviews);
        setRelated(res.related);
        setSelectedColor(res.product.colors[0] || '');
        trackRecentlyViewed(res.product.id);
        setPageSEO(res.product.name, res.product.short_description);
      })
      .catch(() => {
        setProduct(null);
      })
      .finally(() => setLoading(false));
  }, [slug, trackRecentlyViewed]);

  useEffect(() => {
    if (!product) return;
    const ids = recentlyViewedIds.filter((id) => id !== product.id).slice(0, 4);
    if (!ids.length) {
      setRecentProducts([]);
      return;
    }
    api<{ products: Product[] }>(`/api/products-by-ids?ids=${ids.join(',')}`)
      .then((r) => setRecentProducts(r.products))
      .catch(() => setRecentProducts([]));
  }, [product, recentlyViewedIds]);

  const handleShare = async () => {
    const shareUrl = window.location.href;
    if (navigator.share && product) {
      try {
        await navigator.share({ title: product.name, text: product.short_description, url: shareUrl });
        return;
      } catch {
        // fallback copy
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      showToast('Product link copied to clipboard!');
    } catch {
      showToast('Unable to copy link', 'error');
    }
  };

  const handleBuyNow = () => {
    if (!product) return;
    addToCart(product, qty, selectedColor, false);
    navigate('/checkout');
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product) return;
    setSubmittingReview(true);
    try {
      const res = await api<{ review: Review; rating_avg: number; review_count: number }>(
        `/api/products/${product.id}/reviews`,
        {
          method: 'POST',
          body: JSON.stringify({ author_name: authorName, rating, comment }),
        }
      );
      setReviews((prev) => [res.review, ...prev]);
      setProduct((prev) =>
        prev ? { ...prev, rating_avg: res.rating_avg, review_count: res.review_count } : prev
      );
      setAuthorName('');
      setRating(5);
      setComment('');
      showToast('Thank you for reviewing this toy!');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not post review', 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid animate-pulse grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="aspect-square rounded-3xl bg-slate-200 lg:col-span-6" />
          <div className="space-y-4 lg:col-span-6">
            <div className="h-6 w-1/3 rounded-full bg-slate-200" />
            <div className="h-10 w-3/4 rounded-full bg-slate-200" />
            <div className="h-24 w-full rounded-2xl bg-slate-100" />
            <div className="h-12 w-full rounded-full bg-slate-200" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <h1 className="font-display text-3xl font-bold text-[#17203A]">Product not found</h1>
        <p className="mt-2 text-slate-600">This model may have been moved or removed.</p>
        <Link
          to="/shop"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#FF5E3A] px-6 py-3 text-sm font-bold text-white"
        >
          <ArrowLeft size={16} />
          Back to All Models
        </Link>
      </div>
    );
  }

  const wishlisted = isWishlisted(product.id);
  const waInquiryUrl = buildWhatsAppChatUrl(
    settings.whatsapp_number,
    `Hi ${settings.store_name}! I'm interested in *${product.name}* (${selectedColor || 'any color'}) priced at ${formatINR(product.effective_price)}. Is it available?`
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <nav className="mb-6 flex flex-wrap items-center gap-1.5 text-xs font-semibold text-slate-500">
        <Link to="/" className="hover:text-[#FF5E3A]">Home</Link>
        <ChevronRight size={13} />
        <Link to={`/shop?category=${product.category_slug}`} className="hover:text-[#FF5E3A]">
          {product.category_name}
        </Link>
        <ChevronRight size={13} />
        <span className="text-[#17203A]">{product.name}</span>
      </nav>

      {/* Main Product Grid */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
        {/* Image Gallery */}
        <div className="lg:col-span-6">
          <div className="sticky top-24">
            <div className="group relative overflow-hidden rounded-[2rem] border border-orange-100 bg-white p-3 shadow-toy">
              <div className="relative aspect-[4/4.4] overflow-hidden rounded-2xl bg-[#FFF9F2]">
                <img
                  src={product.images[activeImg] || product.images[0]}
                  alt={product.name}
                  className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-105"
                />
                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  aria-label="Zoom image"
                  className="absolute bottom-3 right-3 flex items-center gap-1.5 rounded-full bg-white/90 px-3.5 py-2 text-xs font-bold text-[#17203A] shadow-md backdrop-blur transition hover:bg-[#17203A] hover:text-white"
                >
                  <ZoomIn size={14} />
                  Full View
                </button>
                {product.discount_percent > 0 && (
                  <span className="absolute left-3 top-3 rounded-full bg-[#FF5E3A] px-3 py-1 text-xs font-extrabold text-white shadow-md">
                    {product.discount_percent}% OFF
                  </span>
                )}
              </div>
            </div>

            {product.images.length > 1 && (
              <div className="mt-3 flex gap-3 overflow-x-auto pb-1">
                {product.images.map((img, i) => (
                  <button
                    key={img + i}
                    type="button"
                    onClick={() => setActiveImg(i)}
                    className={`h-20 w-20 shrink-0 overflow-hidden rounded-2xl border-2 bg-white transition ${
                      i === activeImg ? 'border-[#FF5E3A] shadow-md' : 'border-slate-200 opacity-75 hover:opacity-100'
                    }`}
                  >
                    <img src={img} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Info Column */}
        <div className="lg:col-span-6">
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wider">
            <span className="rounded-full bg-orange-50 px-3 py-1 text-[#FF5E3A]">
              {product.brand}
            </span>
            {product.sku && (
              <span className="rounded-full bg-slate-100 px-3 py-1 text-slate-600">
                Code: {product.sku}
              </span>
            )}
            <span className="rounded-full bg-teal-50 px-3 py-1 text-[#0EA5A4]">
              Age: {product.age_group}
            </span>
          </div>

          <h1 className="mt-3 font-display text-3xl font-bold leading-tight text-[#17203A] sm:text-4xl">
            {product.name}
          </h1>

          <div className="mt-3 flex flex-wrap items-center gap-4">
            <RatingStars rating={product.rating_avg} count={product.review_count} size={16} />
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700">
              <CheckCircle2 size={15} />
              {product.stock > 0 ? `In Stock (${product.stock} available)` : 'Out of Stock'}
            </span>
          </div>

          <div className="mt-5 flex flex-wrap items-baseline gap-3 rounded-2xl border border-orange-100 bg-white p-4 shadow-xs">
            <span className="text-4xl font-extrabold text-[#17203A]">
              {formatINR(product.effective_price)}
            </span>
            {product.discount_price && (
              <>
                <span className="text-lg font-semibold text-slate-400 line-through">
                  {formatINR(product.price)}
                </span>
                <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-extrabold text-emerald-800">
                  You Save {formatINR(product.price - product.discount_price)}
                </span>
              </>
            )}
          </div>

          <p className="mt-5 text-sm leading-relaxed text-slate-600 sm:text-base">
            {product.description}
          </p>

          {/* Colors */}
          {product.colors.length > 0 && (
            <div className="mt-6">
              <p className="mb-2.5 text-xs font-extrabold uppercase tracking-wider text-[#17203A]">
                Select Color: <span className="text-[#FF5E3A]">{selectedColor}</span>
              </p>
              <div className="flex flex-wrap gap-2">
                {product.colors.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setSelectedColor(c)}
                    className={`inline-flex items-center gap-2 rounded-full border-2 px-4 py-2 text-xs font-bold transition ${
                      selectedColor === c
                        ? 'border-[#17203A] bg-[#17203A] text-white shadow-sm'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-orange-300'
                    }`}
                  >
                    <span
                      className="h-3.5 w-3.5 rounded-full border border-white/70 shadow-xs"
                      style={{ backgroundColor: colorNameToHex(c) }}
                    />
                    {c}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity + Buttons */}
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center rounded-full border border-slate-200 bg-white p-1 shadow-xs">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="rounded-full p-2.5 text-slate-600 hover:bg-slate-100"
              >
                <Minus size={15} />
              </button>
              <span className="w-10 text-center text-sm font-extrabold text-[#17203A]">{qty}</span>
              <button
                type="button"
                onClick={() => setQty((q) => Math.min(Math.max(1, product.stock), q + 1))}
                aria-label="Increase quantity"
                className="rounded-full p-2.5 text-slate-600 hover:bg-slate-100"
              >
                <Plus size={15} />
              </button>
            </div>

            <button
              type="button"
              disabled={product.stock <= 0}
              onClick={() => addToCart(product, qty, selectedColor, true)}
              className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[#17203A] px-6 py-3.5 text-sm font-bold text-white shadow-lg transition hover:bg-[#FF5E3A] disabled:bg-slate-200 disabled:text-slate-400"
            >
              <ShoppingBag size={18} />
              Add to Cart
            </button>

            <button
              type="button"
              onClick={() => toggleWishlist(product.id, product.name)}
              aria-label="Wishlist"
              className={`flex h-12 w-12 items-center justify-center rounded-full border transition ${
                wishlisted
                  ? 'border-rose-500 bg-rose-500 text-white'
                  : 'border-slate-200 bg-white text-slate-600 hover:text-rose-500'
              }`}
            >
              <Heart size={20} className={wishlisted ? 'fill-white' : ''} />
            </button>
            <button
              type="button"
              onClick={handleShare}
              aria-label="Share product"
              className="flex h-12 w-12 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition hover:border-orange-300 hover:text-[#FF5E3A]"
            >
              <Share2 size={18} />
            </button>
          </div>

          <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <button
              type="button"
              disabled={product.stock <= 0}
              onClick={handleBuyNow}
              className="flex items-center justify-center gap-2 rounded-full bg-[#FF5E3A] py-3.5 text-sm font-bold text-white shadow-md shadow-[#FF5E3A]/25 transition hover:bg-[#E84824] disabled:opacity-40"
            >
              Buy Now
            </button>
            <a
              href={waInquiryUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 rounded-full bg-[#25D366] py-3.5 text-sm font-bold text-white shadow-md shadow-[#25D366]/25 transition hover:bg-[#1FB858]"
            >
              <MessageCircle size={18} />
              Ask on WhatsApp
            </a>
          </div>

          {/* Trust notes */}
          <div className="mt-6 grid grid-cols-2 gap-3 rounded-2xl border border-emerald-100 bg-emerald-50/50 p-4 text-xs font-semibold text-emerald-900">
            <div className="flex items-center gap-2">
              <Truck size={16} className="shrink-0 text-emerald-600" />
              <span>Safe Pan-India Delivery</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck size={16} className="shrink-0 text-emerald-600" />
              <span>Genuine Verified Product</span>
            </div>
          </div>

          {/* Features */}
          {product.features.length > 0 && (
            <div className="mt-8">
              <h2 className="font-display text-xl font-bold text-[#17203A]">Key Highlights</h2>
              <ul className="mt-3 space-y-2">
                {product.features.map((feat) => (
                  <li key={feat} className="flex items-start gap-2.5 text-sm text-slate-700">
                    <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-[#0EA5A4]" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Specs Table */}
          {Object.keys(product.specifications).length > 0 && (
            <div className="mt-8">
              <h2 className="font-display text-xl font-bold text-[#17203A]">Specifications</h2>
              <div className="mt-3 overflow-hidden rounded-2xl border border-orange-100 bg-white">
                {Object.entries(product.specifications).map(([key, value], idx) => (
                  <div
                    key={key}
                    className={`flex justify-between gap-4 px-4 py-3 text-sm ${
                      idx % 2 === 0 ? 'bg-orange-50/30' : 'bg-white'
                    }`}
                  >
                    <span className="font-semibold text-slate-500">{key}</span>
                    <span className="text-right font-bold text-[#17203A]">{value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Customer Reviews */}
      <section className="mt-16 grid grid-cols-1 gap-8 rounded-[2rem] border border-orange-100 bg-white p-6 shadow-toy lg:grid-cols-12 lg:p-10">
        <div className="lg:col-span-5">
          <h2 className="font-display text-2xl font-bold text-[#17203A]">
            Write a Customer Review
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Share how your child liked the {product.sku || product.name}!
          </p>

          <form onSubmit={handleReviewSubmit} className="mt-5 space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-bold text-[#17203A]">
                Your Rating
              </label>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className="p-1 transition hover:scale-110"
                    aria-label={`Rate ${star} stars`}
                  >
                    <Star
                      size={24}
                      className={
                        star <= rating
                          ? 'fill-[#FFC93C] text-[#FFC93C]'
                          : 'fill-slate-100 text-slate-300'
                      }
                    />
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#17203A]">Your Name</label>
              <input
                type="text"
                required
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder="e.g. Priya Menon"
                className="w-full rounded-2xl border border-slate-200 px-4 py-2.5 text-sm focus:border-[#FF5E3A] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#17203A]">Review</label>
              <textarea
                required
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share quality, battery backup, lighting or delivery feedback..."
                className="w-full rounded-2xl border border-slate-200 px-4 py-2.5 text-sm focus:border-[#FF5E3A] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={submittingReview}
              className="inline-flex items-center gap-2 rounded-full bg-[#17203A] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#FF5E3A] disabled:opacity-60"
            >
              {submittingReview && <Loader2 size={15} className="animate-spin" />}
              Post Review
            </button>
          </form>
        </div>

        <div className="lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-bold text-[#17203A]">
              Customer Reviews ({reviews.length})
            </h2>
            <RatingStars rating={product.rating_avg} size={16} />
          </div>

          <div className="mt-5 space-y-4">
            {reviews.length === 0 ? (
              <p className="rounded-2xl bg-slate-50 p-6 text-center text-sm text-slate-500">
                No reviews yet. Be the first parent to review this model!
              </p>
            ) : (
              reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="rounded-2xl border border-slate-100 bg-orange-50/30 p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-extrabold text-[#17203A]">{rev.author_name}</p>
                    <span className="text-xs text-slate-400">{formatDate(rev.created_at)}</span>
                  </div>
                  <div className="mt-1">
                    <RatingStars rating={rev.rating} size={13} />
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{rev.comment}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Related Models */}
      {related.length > 0 && (
        <section className="mt-14">
          <h2 className="mb-6 font-display text-3xl font-bold text-[#17203A]">
            You Might Also Like
          </h2>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4 lg:gap-6">
            {related.map((p, idx) => (
              <ProductCard
                key={p.id}
                product={p}
                index={idx}
                onQuickView={setQuickViewProduct}
              />
            ))}
          </div>
        </section>
      )}

      {/* Recently Viewed */}
      {recentProducts.length > 0 && (
        <section className="mt-14">
          <h2 className="mb-6 font-display text-2xl font-bold text-[#17203A]">
            Recently Viewed
          </h2>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4 lg:gap-6">
            {recentProducts.map((p, idx) => (
              <ProductCard
                key={p.id}
                product={p}
                index={idx}
                onQuickView={setQuickViewProduct}
              />
            ))}
          </div>
        </section>
      )}

      {/* Image Fullscreen Lightbox */}
      <AnimatePresence>
        {lightboxOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxOpen(false)}
            className="fixed inset-0 z-[70] flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
          >
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              aria-label="Close zoom view"
              className="absolute right-5 top-5 rounded-full bg-white/15 p-2.5 text-white hover:bg-white/25"
            >
              <X size={24} />
            </button>
            <motion.img
              initial={{ scale: 0.92 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.92 }}
              src={product.images[activeImg] || product.images[0]}
              alt={product.name}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[92vh] max-w-full rounded-2xl object-contain shadow-2xl"
            />
          </motion.div>
        )}
      </AnimatePresence>

      <QuickViewModal product={quickViewProduct} onClose={() => setQuickViewProduct(null)} />
    </div>
  );
};
