import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  ShieldCheck,
  Truck,
  MessageCircle,
  Zap,
  Star,
  Sparkles,
  Mail,
  CheckCircle2,
  Loader2,
} from 'lucide-react';
import { api } from '../lib/api';
import type { Banner, Category, Product, Testimonial } from '../types';
import { useStore } from '../context/StoreContext';
import { HeroCarousel } from '../components/HeroCarousel';
import { MarqueeStrip } from '../components/MarqueeStrip';
import { ProductCarousel } from '../components/ProductCarousel';
import { ProductCard } from '../components/ProductCard';
import { QuickViewModal } from '../components/QuickViewModal';
import { ProductGridSkeleton } from '../components/LoadingSkeleton';
import { buildWhatsAppChatUrl } from '../lib/format';
import { setPageSEO } from '../lib/seo';

interface HomepageData {
  heroBanners: Banner[];
  promoBanners: Banner[];
  categories: Category[];
  featured: Product[];
  bestsellers: Product[];
  newArrivals: Product[];
  trending: Product[];
  deals: Product[];
  testimonials: Testimonial[];
}

export const HomePage: React.FC = () => {
  const { settings, showToast } = useStore();
  const [data, setData] = useState<HomepageData | null>(null);
  const [loading, setLoading] = useState(true);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribing, setSubscribing] = useState(false);
  const [subscribed, setSubscribed] = useState(false);

  useEffect(() => {
    setPageSEO(
      'VIVAAN — Premium 4×4 Electric Ride-On Jeeps & Toy Store',
      'Shop genuine Baybee, Playland, Littlepup & Elvish ride-on 4×4 electric jeeps & excavators. Order directly via WhatsApp on +91 85904 55472.'
    );
    api<HomepageData>('/api/homepage')
      .then(setData)
      .catch(() => showToast('Unable to load homepage data. Please refresh.', 'error'))
      .finally(() => setLoading(false));
  }, [showToast]);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setSubscribing(true);
    try {
      const res = await api<{ message: string }>('/api/newsletter', {
        method: 'POST',
        body: JSON.stringify({ email: newsletterEmail.trim() }),
      });
      setSubscribed(true);
      setNewsletterEmail('');
      showToast(res.message, 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Subscription failed', 'error');
    } finally {
      setSubscribing(false);
    }
  };

  return (
    <div className="overflow-x-clip">
      {/* Hero Image Slider */}
      <HeroCarousel banners={data?.heroBanners || []} />

      {/* Continuous Smooth Sliding Ticker */}
      <div className="mt-6">
        <MarqueeStrip />
      </div>

      {/* Trust Features Strip */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {[
            {
              icon: Zap,
              title: '12V 4-Motor Power',
              desc: 'Long-lasting dual batteries',
              bg: 'bg-orange-50 text-[#FF5E3A]',
            },
            {
              icon: ShieldCheck,
              title: '100% Genuine Stock',
              desc: 'Real uploaded catalog photos',
              bg: 'bg-teal-50 text-[#0EA5A4]',
            },
            {
              icon: Truck,
              title: 'Safe Pan-India Shipping',
              desc: 'Reinforced protective cartons',
              bg: 'bg-indigo-50 text-[#4F46E5]',
            },
            {
              icon: MessageCircle,
              title: 'WhatsApp Ordering',
              desc: 'Personal confirmation & support',
              bg: 'bg-emerald-50 text-emerald-600',
            },
          ].map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.06 }}
                className="flex flex-col items-start gap-2.5 rounded-2xl border border-orange-100/70 bg-white p-3.5 shadow-xs sm:flex-row sm:items-center sm:gap-3 sm:rounded-3xl sm:p-4"
              >
                <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl sm:h-11 sm:w-11 sm:rounded-2xl ${item.bg}`}>
                  <Icon size={19} />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-extrabold leading-snug text-[#17203A] sm:truncate sm:text-sm">{item.title}</p>
                  <p className="text-[11px] leading-snug text-slate-500 sm:truncate sm:text-xs">{item.desc}</p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Shop by Category */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="inline-block rounded-full bg-indigo-50 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#4F46E5]">
              Browse Collection
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold text-[#17203A] sm:text-4xl">
              Shop by Category
            </h2>
          </div>
          <Link
            to="/shop"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#FF5E3A] hover:underline"
          >
            View All Models
            <ArrowRight size={15} />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {(data?.categories || []).map((cat, idx) => (
            <motion.div
              key={cat.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.05 }}
            >
              <Link
                to={`/shop?category=${cat.slug}`}
                className="group flex h-full flex-col items-center rounded-3xl border border-orange-100/70 p-3 text-center transition-all duration-300 hover:-translate-y-1.5 hover:border-orange-200 hover:shadow-toy-hover"
                style={{ backgroundColor: cat.accent_color || '#FFF4EC' }}
              >
                <div className="aspect-square w-full overflow-hidden rounded-2xl bg-white shadow-sm">
                  <img
                    src={cat.image || '/products/mj136n-fm-rubico-jeep.jpeg'}
                    alt={cat.name}
                    loading="lazy"
                    className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-110"
                  />
                </div>
                <h3 className="mt-3 font-display text-sm font-bold leading-tight text-[#17203A]">
                  {cat.name}
                </h3>
                <span className="mt-1 text-[11px] font-semibold text-slate-600">
                  {cat.product_count} {cat.product_count === 1 ? 'model' : 'models'}
                </span>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Featured Sliding Carousel */}
      {loading ? (
        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <ProductGridSkeleton count={4} />
        </section>
      ) : (
        <ProductCarousel
          badge="Handpicked Highlights"
          title="Featured 4×4 Ride-Ons"
          subtitle="Our most-requested models with parental remote control, LED lighting & swing mode."
          products={data?.featured || []}
          viewAllTo="/shop?featured=true"
          onQuickView={setQuickViewProduct}
        />
      )}

      {/* Dual Promotional Banners */}
      {data?.promoBanners && data.promoBanners.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {data.promoBanners.slice(0, 2).map((banner, idx) => (
              <motion.div
                key={banner.id}
                initial={{ opacity: 0, x: idx === 0 ? -24 : 24 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45 }}
                className="group relative flex flex-col justify-between overflow-hidden rounded-[2rem] border border-orange-100/80 p-6 shadow-toy sm:flex-row sm:items-center sm:p-8"
                style={{ backgroundColor: banner.bg_color || '#FFF4EC' }}
              >
                <div className="relative z-10 max-w-sm">
                  {banner.badge_text && (
                    <span className="inline-block rounded-full bg-white px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-[#FF5E3A] shadow-xs">
                      {banner.badge_text}
                    </span>
                  )}
                  <h3 className="mt-3 font-display text-2xl font-bold leading-tight text-[#17203A] sm:text-3xl">
                    {banner.title}
                  </h3>
                  <p className="mt-2 text-sm text-slate-600">{banner.subtitle}</p>
                  <Link
                    to={banner.cta_link || '/shop'}
                    className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-[#17203A] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#FF5E3A]"
                  >
                    {banner.cta_text || 'Shop Now'}
                    <ArrowRight size={14} />
                  </Link>
                </div>
                <div className="mt-5 h-44 w-full shrink-0 overflow-hidden rounded-2xl border-2 border-white bg-white shadow-lg sm:mt-0 sm:h-48 sm:w-44">
                  <img
                    src={banner.image}
                    alt={banner.title}
                    loading="lazy"
                    className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
              </motion.div>
            ))}
          </div>
        </section>
      )}

      {/* Best Sellers Carousel */}
      <ProductCarousel
        badge="Parent Favourites"
        title="Best-Selling Models"
        subtitle="Top-rated electric jeeps & excavators loved by families across India."
        products={data?.bestsellers || []}
        viewAllTo="/shop?bestseller=true"
        onQuickView={setQuickViewProduct}
      />

      {/* Mid-Page Spotlight Promo Card */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="bg-dots-soft relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#17203A] via-[#1E2B52] to-[#312E81] px-6 py-12 text-white shadow-2xl sm:px-12 lg:py-16"
        >
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFC93C] px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-[#17203A]">
                <Sparkles size={13} />
                Festival Offer
              </span>
              <h2 className="mt-4 font-display text-3xl font-bold leading-tight sm:text-4xl lg:text-5xl">
                {settings.homepage_promo_title}
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-indigo-100 sm:text-base">
                {settings.homepage_promo_subtitle}
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  to="/shop?sort=discount"
                  className="inline-flex items-center gap-2 rounded-full bg-[#FF5E3A] px-7 py-3.5 text-sm font-bold text-white shadow-lg transition hover:bg-[#E84824]"
                >
                  Shop Special Discounts
                  <ArrowRight size={16} />
                </Link>
                <a
                  href={buildWhatsAppChatUrl(
                    settings.whatsapp_number,
                    `Hi ${settings.store_name}! I'd like to ask about today's ride-on jeep offers.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-6 py-3.5 text-sm font-bold text-white transition hover:bg-[#1FB858]"
                >
                  <MessageCircle size={17} />
                  WhatsApp Offer Check
                </a>
              </div>
            </div>

            <div className="flex justify-center lg:col-span-5">
              <div className="animate-float-slow grid grid-cols-2 gap-3">
                <img
                  src={`${import.meta.env.BASE_URL}products/mj137n-fm-rampage-jeep.jpeg`}
                  alt="MJ137N-FM Rampage Jeep"
                  className="h-32 w-32 rounded-2xl border-2 border-white/25 object-cover object-top shadow-xl sm:h-44 sm:w-44"
                />
                <img
                  src={`${import.meta.env.BASE_URL}products/pl3333-mp-matte-thar-jeep.jpeg`}
                  alt="PL3333 MP Matte Thar Jeep"
                  className="mt-4 h-32 w-32 rounded-2xl border-2 border-white/25 object-cover object-top shadow-xl sm:mt-6 sm:h-44 sm:w-44"
                />
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* New Arrivals Carousel */}
      <ProductCarousel
        badge="Fresh Drops"
        title="New Arrivals"
        subtitle="The newest projector-light & big-size 4×4 jeeps just added to our showroom."
        products={data?.newArrivals || []}
        viewAllTo="/shop?newArrival=true"
        onQuickView={setQuickViewProduct}
      />

      {/* Trending Carousel */}
      <ProductCarousel
        badge="Most Viewed"
        title="Trending Now"
        subtitle="See which models parents are enquiring about most on WhatsApp this week."
        products={data?.trending || []}
        viewAllTo="/shop?trending=true"
        onQuickView={setQuickViewProduct}
      />

      {/* Special Discounts Grid */}
      {data?.deals && data.deals.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="inline-block rounded-full bg-rose-100 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-rose-600">
                Save Big
              </span>
              <h2 className="mt-2 font-display text-3xl font-bold text-[#17203A] sm:text-4xl">
                Special Discounts
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Biggest savings across our entire in-stock catalog of 14 ride-on models.
              </p>
            </div>
            <Link
              to="/shop?sort=discount"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#17203A] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#FF5E3A]"
            >
              View All Offers
              <ArrowRight size={14} />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-6">
            {data.deals.slice(0, 4).map((product, idx) => (
              <ProductCard
                key={product.id}
                product={product}
                index={idx}
                onQuickView={setQuickViewProduct}
              />
            ))}
          </div>
        </section>
      )}

      {/* Customer Testimonials */}
      {data?.testimonials && data.testimonials.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="mb-8 text-center">
            <span className="inline-block rounded-full bg-amber-100 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-amber-800">
              Happy Families
            </span>
            <h2 className="mt-2 font-display text-3xl font-bold text-[#17203A] sm:text-4xl">
              Loved by Parents Across India
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
            {data.testimonials.map((t, idx) => (
              <motion.div
                key={t.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.06 }}
                className="flex flex-col rounded-3xl border border-orange-100/80 bg-white p-6 shadow-toy"
              >
                <div className="flex gap-0.5">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <Star key={i} size={15} className="fill-[#FFC93C] text-[#FFC93C]" />
                  ))}
                </div>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-600">
                  “{t.quote}”
                </p>
                <div className="mt-5 border-t border-slate-100 pt-3">
                  <p className="text-sm font-extrabold text-[#17203A]">{t.customer_name}</p>
                  <p className="text-xs font-medium text-slate-400">
                    {t.location} • <span className="text-[#0EA5A4]">{t.tag}</span>
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </section>
      )}

      {/* Newsletter Section */}
      <section className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-[2rem] border border-orange-200/70 bg-gradient-to-r from-[#FFF0E6] via-[#FFF8E7] to-[#E6FAF8] px-6 py-10 text-center shadow-toy sm:px-12 sm:py-12">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-[#FF5E3A] shadow-sm">
            <Mail size={22} />
          </div>
          <h2 className="font-display text-3xl font-bold text-[#17203A]">
            Get New Arrival Alerts &amp; Exclusive Deals
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
            Be the first to know when new 4×4 electric jeeps and festive discounts drop at VIVAAN.
          </p>

          {subscribed ? (
            <div className="mx-auto mt-6 inline-flex items-center gap-2 rounded-full bg-emerald-100 px-5 py-3 text-sm font-bold text-emerald-800">
              <CheckCircle2 size={18} />
              You’re subscribed! Watch out for exciting drops.
            </div>
          ) : (
            <form
              onSubmit={handleSubscribe}
              className="mx-auto mt-6 flex max-w-md flex-col gap-2.5 sm:flex-row"
            >
              <input
                type="email"
                required
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="Enter your email address"
                className="flex-1 rounded-full border border-orange-200 bg-white px-5 py-3 text-sm font-medium text-[#17203A] shadow-xs placeholder:text-slate-400 focus:border-[#FF5E3A] focus:outline-none"
              />
              <button
                type="submit"
                disabled={subscribing}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#FF5E3A] px-6 py-3 text-sm font-bold text-white shadow-md shadow-[#FF5E3A]/25 transition hover:bg-[#E84824] disabled:opacity-60"
              >
                {subscribing && <Loader2 size={15} className="animate-spin" />}
                Subscribe
              </button>
            </form>
          )}
        </div>
      </section>

      <QuickViewModal product={quickViewProduct} onClose={() => setQuickViewProduct(null)} />
    </div>
  );
};
