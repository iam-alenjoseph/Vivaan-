import React, { useState, useEffect } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Search,
  ShoppingBag,
  Heart,
  Menu,
  X,
  ChevronDown,
  ShieldCheck,
  MessageCircle,
  Sparkles,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useStore } from '../context/StoreContext';
import { SearchOverlay } from './SearchOverlay';
import { buildWhatsAppChatUrl } from '../lib/format';

export const Navbar: React.FC = () => {
  const { settings, categories, wishlistIds } = useStore();
  const { itemCount, openDrawer } = useCart();
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [catsOpen, setCatsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-bold transition-colors ${
      isActive ? 'text-[#FF5E3A]' : 'text-[#17203A] hover:text-[#FF5E3A]'
    }`;

  return (
    <>
      {/* Announcement Bar */}
      <div className="bg-gradient-to-r from-[#FF5E3A] via-[#FF7A3A] to-[#FF5E3A] px-4 py-2 text-center text-[11px] font-bold tracking-wide text-white sm:text-xs">
        <div className="mx-auto flex max-w-7xl items-center justify-center gap-2">
          <Sparkles size={13} className="hidden shrink-0 fill-[#FFC93C] text-[#FFC93C] sm:inline" />
          <span className="truncate">{settings.announcement_text}</span>
        </div>
      </div>

      {/* Sticky Navigation */}
      <header
        className={`sticky top-0 z-40 transition-all duration-300 ${
          scrolled
            ? 'border-b border-orange-100/90 bg-white/95 shadow-md shadow-slate-900/5 backdrop-blur-lg'
            : 'border-b border-orange-100/50 bg-[#FFFBF5]/90 backdrop-blur-md'
        }`}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-3 sm:h-[72px] sm:gap-4 sm:px-6 lg:px-8">
          {/* Mobile menu button + Brand */}
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-[#17203A] shadow-sm ring-1 ring-slate-200/70 transition hover:bg-orange-50 sm:h-10 sm:w-10 sm:rounded-2xl lg:hidden"
            >
              <Menu size={19} />
            </button>

            <Link to="/" className="flex min-w-0 items-center gap-2 sm:gap-2.5">
              {settings.logo_url ? (
                <img
                  src={settings.logo_url}
                  alt={settings.store_name}
                  className="h-9 w-auto rounded-xl object-contain sm:h-10"
                />
              ) : (
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#FF5E3A] to-[#FF8A3D] font-display text-lg font-bold text-white shadow-md shadow-[#FF5E3A]/30 sm:h-10 sm:w-10 sm:rounded-2xl sm:text-xl">
                  V
                </div>
              )}
              <div className="flex min-w-0 flex-col leading-none">
                <span className="truncate font-display text-lg font-bold tracking-tight text-[#17203A] sm:text-2xl">
                  {settings.store_name}
                </span>
                <span className="hidden text-[10px] font-bold uppercase tracking-[0.18em] text-[#FF5E3A] sm:block">
                  Ride-On &amp; Toy Store
                </span>
              </div>
            </Link>
          </div>

          {/* Desktop nav links */}
          <nav className="hidden items-center gap-7 lg:flex">
            <NavLink to="/" className={navLinkClass} end>
              Home
            </NavLink>
            <NavLink to="/shop" className={navLinkClass}>
              All Models
            </NavLink>

            {/* Categories dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setCatsOpen(true)}
              onMouseLeave={() => setCatsOpen(false)}
            >
              <button
                type="button"
                onClick={() => setCatsOpen((v) => !v)}
                className="inline-flex items-center gap-1 text-sm font-bold text-[#17203A] transition hover:text-[#FF5E3A]"
              >
                Categories
                <ChevronDown
                  size={15}
                  className={`transition-transform duration-200 ${catsOpen ? 'rotate-180' : ''}`}
                />
              </button>

              <AnimatePresence>
                {catsOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.98 }}
                    transition={{ duration: 0.18 }}
                    className="absolute left-1/2 top-full w-[460px] -translate-x-1/2 pt-3"
                  >
                    <div className="grid grid-cols-2 gap-2 rounded-3xl border border-orange-100 bg-white p-3.5 shadow-2xl">
                      {categories.map((cat) => (
                        <Link
                          key={cat.id}
                          to={`/shop?category=${cat.slug}`}
                          onClick={() => setCatsOpen(false)}
                          className="flex items-center gap-3 rounded-2xl p-2 transition hover:bg-orange-50/80"
                        >
                          <img
                            src={cat.image || '/products/mj136n-fm-rubico-jeep.jpeg'}
                            alt={cat.name}
                            className="h-11 w-11 rounded-xl object-cover object-top ring-1 ring-slate-100"
                          />
                          <div className="min-w-0">
                            <p className="truncate text-xs font-extrabold text-[#17203A]">
                              {cat.name}
                            </p>
                            <p className="text-[11px] font-medium text-slate-400">
                              {cat.product_count} {cat.product_count === 1 ? 'model' : 'models'}
                            </p>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <NavLink to="/shop?sort=discount" className={navLinkClass}>
              Deals
            </NavLink>
            <NavLink to="/contact" className={navLinkClass}>
              Contact
            </NavLink>
          </nav>

          {/* Actions */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search toys"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#17203A] shadow-xs ring-1 ring-slate-200/80 transition hover:bg-orange-50 hover:text-[#FF5E3A] sm:h-10 sm:w-10"
            >
              <Search size={17} />
            </button>

            <Link
              to="/wishlist"
              aria-label="Wishlist"
              className="relative flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#17203A] shadow-xs ring-1 ring-slate-200/80 transition hover:bg-rose-50 hover:text-rose-500 sm:h-10 sm:w-10"
            >
              <Heart size={17} />
              {wishlistIds.length > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] font-extrabold text-white shadow-sm sm:h-5 sm:min-w-5 sm:text-[10px]">
                  {wishlistIds.length}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={openDrawer}
              aria-label="Open shopping cart"
              className="relative flex h-9 items-center gap-1.5 rounded-full bg-[#17203A] px-2.5 text-white shadow-md transition hover:bg-[#FF5E3A] sm:h-10 sm:gap-2 sm:px-4"
            >
              <ShoppingBag size={16} />
              <span className="hidden text-xs font-bold sm:inline">Cart</span>
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#FFC93C] px-1 text-[10px] font-extrabold text-[#17203A]">
                {itemCount}
              </span>
            </button>

            <Link
              to="/admin"
              title="Admin Dashboard"
              className="hidden h-10 items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 text-xs font-bold text-slate-600 transition hover:border-[#4F46E5] hover:text-[#4F46E5] xl:inline-flex"
            >
              <ShieldCheck size={14} />
              Admin
            </Link>
          </div>
        </div>
      </header>

      {/* Mobile Slide-Over Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 z-50 bg-[#17203A]/50 backdrop-blur-xs lg:hidden"
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 320 }}
              className="fixed inset-y-0 left-0 z-50 flex w-[84%] max-w-xs flex-col bg-[#FFFBF5] p-5 shadow-2xl lg:hidden"
            >
              <div className="flex items-center justify-between border-b border-orange-100 pb-4">
                <span className="font-display text-2xl font-bold text-[#17203A]">
                  {settings.store_name}
                </span>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close menu"
                  className="rounded-full bg-slate-100 p-2 text-slate-600"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="mt-5 flex flex-1 flex-col gap-1 overflow-y-auto">
                {[
                  { to: '/', label: 'Home' },
                  { to: '/shop', label: 'All Ride-On Models' },
                  { to: '/shop?sort=discount', label: 'Special Offers' },
                  { to: '/wishlist', label: `Wishlist (${wishlistIds.length})` },
                  { to: '/cart', label: `Shopping Cart (${itemCount})` },
                  { to: '/contact', label: 'Contact Us' },
                  { to: '/admin', label: 'Admin Dashboard' },
                ].map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className="rounded-2xl px-4 py-3 text-sm font-bold text-[#17203A] transition hover:bg-orange-50 hover:text-[#FF5E3A]"
                  >
                    {item.label}
                  </Link>
                ))}

                <div className="mt-4 border-t border-orange-100 pt-4">
                  <p className="px-4 text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                    Categories
                  </p>
                  <div className="mt-2 space-y-1">
                    {categories.map((cat) => (
                      <Link
                        key={cat.id}
                        to={`/shop?category=${cat.slug}`}
                        onClick={() => setMobileOpen(false)}
                        className="flex items-center gap-3 rounded-xl px-4 py-2 text-xs font-bold text-slate-700 hover:bg-orange-50"
                      >
                        <img
                          src={cat.image}
                          alt={cat.name}
                          className="h-8 w-8 rounded-lg object-cover object-top"
                        />
                        <span>{cat.name}</span>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>

              <a
                href={buildWhatsAppChatUrl(
                  settings.whatsapp_number,
                  `Hi ${settings.store_name}! I'd like help choosing a ride-on jeep.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 flex items-center justify-center gap-2 rounded-full bg-[#25D366] py-3 text-sm font-bold text-white shadow-md"
              >
                <MessageCircle size={18} />
                Chat on WhatsApp
              </a>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
};
