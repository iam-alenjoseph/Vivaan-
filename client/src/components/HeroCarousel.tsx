import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, ChevronLeft, ChevronRight, Sparkles, MessageCircle, ShieldCheck } from 'lucide-react';
import type { Banner } from '../types';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppChatUrl } from '../lib/format';

interface HeroCarouselProps {
  banners: Banner[];
}

export const HeroCarousel: React.FC<HeroCarouselProps> = ({ banners }) => {
  const { settings } = useStore();
  const [[active, direction], setSlide] = useState<[number, number]>([0, 1]);
  const [paused, setPaused] = useState(false);

  const slides = banners.length
    ? banners
    : [
        {
          id: 1,
          type: 'hero' as const,
          title: 'Big Adventures Start on Four Wheels',
          subtitle:
            'Explore our real in-stock lineup of Baybee, Playland & Littlepup 12V 4×4 electric ride-on jeeps.',
          badge_text: 'BIG SIZE 4×4 COLLECTION',
          cta_text: 'Explore 4×4 Jeeps',
          cta_link: '/shop',
          image: '/products/mj136n-fm-rubico-jeep.jpeg',
          bg_color: 'linear-gradient(135deg, #FFF5EB 0%, #FFE4D6 55%, #E0F2FE 100%)',
          is_active: true,
          sort_order: 1,
        },
      ];

  const paginate = (dir: number) => {
    setSlide(([curr]) => [(curr + dir + slides.length) % slides.length, dir]);
  };

  const touchStartX = React.useRef<number | null>(null);
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };
  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || slides.length <= 1) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) > 45) paginate(delta < 0 ? 1 : -1);
  };

  useEffect(() => {
    if (slides.length <= 1 || paused) return;
    const timer = window.setInterval(() => {
      setSlide(([curr]) => [(curr + 1) % slides.length, 1]);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [slides.length, paused, active]);

  const current = slides[active % slides.length];

  const variants = {
    enter: (dir: number) => ({
      x: dir > 0 ? 64 : -64,
      opacity: 0,
    }),
    center: {
      x: 0,
      opacity: 1,
    },
    exit: (dir: number) => ({
      x: dir > 0 ? -64 : 64,
      opacity: 0,
    }),
  };

  return (
    <section
      className="relative mx-auto max-w-7xl px-4 pb-4 pt-4 sm:px-6 lg:px-8"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div
        className="relative overflow-hidden rounded-[1.75rem] border border-orange-100/80 shadow-toy sm:rounded-[2rem]"
        style={{ background: current.bg_color || '#FFF5EB' }}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={current.id}
            custom={direction}
            variants={variants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
            className="grid min-h-[440px] grid-cols-1 items-center md:min-h-[500px] lg:min-h-[540px] lg:grid-cols-12"
          >
            {/* Copy Column */}
            <div className="relative z-10 flex flex-col items-start px-5 pb-4 pt-7 sm:px-10 sm:py-10 md:px-12 lg:col-span-6 lg:py-14">
              {current.badge_text && (
                <motion.span
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-[#FF5E3A] shadow-sm sm:mb-4 sm:px-4 sm:py-1.5 sm:text-xs"
                >
                  <Sparkles size={12} className="fill-[#FFC93C] text-[#FFC93C]" />
                  {current.badge_text}
                </motion.span>
              )}

              <motion.h1
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.16, duration: 0.4 }}
                className="font-display text-[30px] font-bold leading-[1.08] tracking-tight text-[#17203A] sm:text-5xl lg:text-[56px]"
              >
                {current.title}
              </motion.h1>

              {current.subtitle && (
                <motion.p
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.24, duration: 0.4 }}
                  className="mt-3 max-w-lg text-sm leading-relaxed text-slate-600 sm:mt-4 sm:text-lg"
                >
                  {current.subtitle}
                </motion.p>
              )}

              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 0.35 }}
                className="mt-5 flex w-full flex-wrap items-center gap-2.5 sm:mt-7 sm:w-auto sm:gap-3"
              >
                <Link
                  to={current.cta_link || '/shop'}
                  className="group inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#FF5E3A] px-5 py-3 text-xs font-bold text-white shadow-lg shadow-[#FF5E3A]/30 transition hover:-translate-y-0.5 hover:bg-[#E84824] sm:flex-initial sm:gap-2 sm:px-7 sm:py-3.5 sm:text-sm"
                >
                  {current.cta_text || 'Shop Now'}
                  <ArrowRight size={15} className="transition-transform group-hover:translate-x-0.5" />
                </Link>
                <a
                  href={buildWhatsAppChatUrl(
                    settings.whatsapp_number,
                    `Hi ${settings.store_name}! I would like to know more about "${current.title}".`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-slate-200 bg-white/95 px-4 py-3 text-xs font-bold text-[#17203A] shadow-sm transition hover:-translate-y-0.5 hover:border-[#25D366] hover:text-[#15803d] sm:flex-initial sm:gap-2 sm:px-6 sm:py-3.5 sm:text-sm"
                >
                  <MessageCircle size={15} className="shrink-0 text-[#25D366]" />
                  <span>WhatsApp</span>
                </a>
              </motion.div>

              <div className="mt-4 flex items-center gap-2 text-[11px] font-bold text-slate-500 sm:mt-6 sm:text-xs">
                <ShieldCheck size={14} className="shrink-0 text-[#0EA5A4]" />
                <span>Genuine stock • Real catalog photos • Verified on WhatsApp</span>
              </div>
            </div>

            {/* Product Showcase Column */}
            <div className="relative flex h-64 items-center justify-center px-4 pb-12 pt-2 sm:h-80 sm:pb-14 lg:col-span-6 lg:h-full lg:p-6">
              <div className="relative h-full max-h-[460px] w-full max-w-[300px] overflow-hidden rounded-[1.5rem] border-4 border-white/80 bg-white shadow-2xl sm:max-w-[380px] sm:rounded-[2rem] lg:max-w-[440px]">
                <img
                  src={current.image}
                  alt={current.title}
                  className="animate-ken-burns h-full w-full object-cover object-top"
                />
              </div>

              {/* Floating slide counter pill */}
              <div className="animate-float-slow absolute bottom-8 right-6 hidden rounded-2xl border border-orange-100 bg-white/95 px-4 py-2.5 shadow-xl backdrop-blur sm:flex sm:flex-col">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                  In Stock Now
                </span>
                <span className="font-display text-sm font-bold text-[#17203A]">
                  12V 4×4 Electric Ride-Ons
                </span>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Manual prev/next arrows */}
        {slides.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => paginate(-1)}
              aria-label="Previous slide"
              className="absolute left-3 top-1/2 z-20 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#17203A] shadow-lg backdrop-blur transition hover:scale-105 hover:bg-white sm:flex"
            >
              <ChevronLeft size={20} />
            </button>
            <button
              type="button"
              onClick={() => paginate(1)}
              aria-label="Next slide"
              className="absolute right-3 top-1/2 z-20 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#17203A] shadow-lg backdrop-blur transition hover:scale-105 hover:bg-white sm:flex"
            >
              <ChevronRight size={20} />
            </button>

            {/* Animated progress dots */}
            <div className="absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2 rounded-full bg-white/85 px-3.5 py-2 shadow-sm backdrop-blur-md">
              {slides.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSlide([idx, idx > active ? 1 : -1])}
                  aria-label={`Go to slide ${idx + 1}`}
                  className={`relative h-2 overflow-hidden rounded-full transition-all duration-300 ${
                    idx === active ? 'w-10 bg-orange-200' : 'w-2 bg-slate-300 hover:bg-slate-400'
                  }`}
                >
                  {idx === active && !paused && (
                    <span
                      key={`prog-${active}`}
                      className="animate-progress-fill absolute inset-0 rounded-full bg-[#FF5E3A]"
                    />
                  )}
                  {idx === active && paused && (
                    <span className="absolute inset-0 rounded-full bg-[#FF5E3A]" />
                  )}
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
};
