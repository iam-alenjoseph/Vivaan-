import React from 'react';
import { Link } from 'react-router-dom';
import {
  Phone,
  Mail,
  MapPin,
  Clock,
  Instagram,
  Facebook,
  MessageCircle,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppChatUrl } from '../lib/format';

export const Footer: React.FC = () => {
  const { settings, categories } = useStore();
  const waUrl = buildWhatsAppChatUrl(
    settings.whatsapp_number,
    `Hi ${settings.store_name}! I visited your online store and would like assistance.`
  );

  return (
    <footer className="mt-16 bg-[#17203A] text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div>
            <Link to="/" className="inline-flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-[#FF5E3A] to-[#FF8A3D] font-display text-xl font-bold text-white shadow-lg">
                V
              </div>
              <span className="font-display text-2xl font-bold text-white">
                {settings.store_name}
              </span>
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-slate-400">
              {settings.tagline}. Every model on our store is photographed from our genuine in-stock catalog and confirmed personally on WhatsApp.
            </p>
            <div className="mt-5 flex items-center gap-3">
              {settings.instagram_url && (
                <a
                  href={settings.instagram_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-[#FF5E3A]"
                >
                  <Instagram size={18} />
                </a>
              )}
              {settings.facebook_url && (
                <a
                  href={settings.facebook_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-[#1877F2]"
                >
                  <Facebook size={18} />
                </a>
              )}
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-[#25D366]/20 text-[#25D366] transition hover:bg-[#25D366] hover:text-white"
              >
                <MessageCircle size={18} />
              </a>
            </div>
          </div>

          {/* Categories */}
          <div>
            <h3 className="font-display text-lg font-bold text-white">Shop Categories</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {categories.slice(0, 6).map((cat) => (
                <li key={cat.id}>
                  <Link
                    to={`/shop?category=${cat.slug}`}
                    className="transition hover:text-[#FFC93C]"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-display text-lg font-bold text-white">Quick Links</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li><Link to="/shop" className="transition hover:text-[#FFC93C]">All 14 Models</Link></li>
              <li><Link to="/shop?sort=discount" className="transition hover:text-[#FFC93C]">Special Offers</Link></li>
              <li><Link to="/wishlist" className="transition hover:text-[#FFC93C]">My Wishlist</Link></li>
              <li><Link to="/cart" className="transition hover:text-[#FFC93C]">Shopping Cart</Link></li>
              <li><Link to="/contact" className="transition hover:text-[#FFC93C]">Contact &amp; Directions</Link></li>
              <li><Link to="/admin" className="transition hover:text-[#FFC93C]">Admin Login</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-display text-lg font-bold text-white">Contact Store</h3>
            <ul className="mt-4 space-y-3 text-sm text-slate-300">
              <li className="flex items-start gap-2.5">
                <MapPin size={17} className="mt-0.5 shrink-0 text-[#FF5E3A]" />
                <span>{settings.address}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone size={16} className="shrink-0 text-[#FFC93C]" />
                <a href={`tel:${settings.contact_phone}`} className="hover:text-white">
                  {settings.contact_phone}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail size={16} className="shrink-0 text-[#0EA5A4]" />
                <a href={`mailto:${settings.email}`} className="hover:text-white">
                  {settings.email}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Clock size={16} className="shrink-0 text-slate-400" />
                <span>{settings.opening_hours}</span>
              </li>
            </ul>

            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#25D366] px-5 py-2.5 text-xs font-extrabold text-white shadow-md transition hover:bg-[#1FB858]"
            >
              <MessageCircle size={15} />
              Order on WhatsApp
            </a>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row">
          <p>© {new Date().getFullYear()} {settings.store_name}. All rights reserved.</p>
          <div className="flex items-center gap-5">
            <Link to="/privacy-policy" className="hover:text-white">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-white">Terms &amp; Conditions</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
