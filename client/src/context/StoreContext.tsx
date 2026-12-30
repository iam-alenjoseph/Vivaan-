import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { api } from '../lib/api';
import type { Category, StoreSettings } from '../types';

export interface ToastItem {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

interface StoreContextValue {
  settings: StoreSettings;
  categories: Category[];
  loading: boolean;
  wishlistIds: number[];
  recentlyViewedIds: number[];
  toasts: ToastItem[];
  toggleWishlist: (productId: number, productName?: string) => void;
  isWishlisted: (productId: number) => boolean;
  trackRecentlyViewed: (productId: number) => void;
  showToast: (message: string, type?: ToastItem['type']) => void;
  dismissToast: (id: string) => void;
  refreshStore: () => Promise<void>;
}

const DEFAULT_SETTINGS: StoreSettings = {
  store_name: 'VIVAAN',
  tagline: 'Curated Toys & Ride-On Wonders for Happy Childhoods',
  logo_url: '',
  whatsapp_number: '918590455472',
  contact_phone: '+91 85904 55472',
  email: 'hello@vivaantoys.in',
  address: 'VIVAAN Toy Store, MG Road, Kochi, Kerala 682016, India',
  maps_embed_url: 'https://www.google.com/maps?q=MG+Road,+Kochi,+Kerala,+India&output=embed',
  maps_link: 'https://maps.google.com/?q=MG+Road,+Kochi,+Kerala,+India',
  opening_hours: 'Monday – Sunday: 10:00 AM – 8:30 PM',
  instagram_url: 'https://instagram.com/vivaantoys',
  facebook_url: 'https://facebook.com/vivaantoys',
  delivery_info: 'Pan-India safe delivery in 3–7 business days.',
  delivery_charge: 99,
  free_delivery_threshold: 2999,
  announcement_text: 'Free Shipping above ₹2,999  •  Order directly on WhatsApp: +91 85904 55472',
  homepage_promo_title: 'Mega 4×4 Ride-On Carnival — Up to 28% Off!',
  homepage_promo_subtitle: 'Bring home big smiles with 12V dual-battery jeeps featuring parental remote control & LED lights.',
};

const WISHLIST_KEY = 'vivaan_wishlist_ids';
const RECENT_KEY = 'vivaan_recently_viewed';

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

function readIds(key: string): number[] {
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((n) => typeof n === 'number') : [];
  } catch {
    return [];
  }
}

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_SETTINGS);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [wishlistIds, setWishlistIds] = useState<number[]>(() => readIds(WISHLIST_KEY));
  const [recentlyViewedIds, setRecentlyViewedIds] = useState<number[]>(() => readIds(RECENT_KEY));
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback((message: string, type: ToastItem['type'] = 'success') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const refreshStore = useCallback(async () => {
    try {
      const [settingsRes, catsRes] = await Promise.all([
        api<{ settings: StoreSettings }>('/api/settings'),
        api<{ categories: Category[] }>('/api/categories'),
      ]);
      if (settingsRes.settings) setSettings(settingsRes.settings);
      if (catsRes.categories) setCategories(catsRes.categories);
    } catch {
      // Keep graceful defaults if server is temporarily unreachable
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshStore();
  }, [refreshStore]);

  const toggleWishlist = useCallback(
    (productId: number, productName?: string) => {
      setWishlistIds((prev) => {
        const exists = prev.includes(productId);
        const next = exists ? prev.filter((id) => id !== productId) : [productId, ...prev];
        try {
          localStorage.setItem(WISHLIST_KEY, JSON.stringify(next));
        } catch {
          // ignore
        }
        showToast(
          exists
            ? `Removed ${productName || 'item'} from wishlist`
            : `Saved ${productName || 'item'} to wishlist`,
          exists ? 'info' : 'success'
        );
        return next;
      });
    },
    [showToast]
  );

  const isWishlisted = useCallback((productId: number) => wishlistIds.includes(productId), [wishlistIds]);

  const trackRecentlyViewed = useCallback((productId: number) => {
    setRecentlyViewedIds((prev) => {
      const next = [productId, ...prev.filter((id) => id !== productId)].slice(0, 8);
      try {
        localStorage.setItem(RECENT_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  return (
    <StoreContext.Provider
      value={{
        settings,
        categories,
        loading,
        wishlistIds,
        recentlyViewedIds,
        toasts,
        toggleWishlist,
        isWishlisted,
        trackRecentlyViewed,
        showToast,
        dismissToast,
        refreshStore,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
