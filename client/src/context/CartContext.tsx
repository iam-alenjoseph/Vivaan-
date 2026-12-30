import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import type { CartItem, Product } from '../types';
import { useStore } from './StoreContext';

const CART_KEY = 'vivaan_cart_items';

interface CartContextValue {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  deliveryCharge: number;
  total: number;
  amountToFreeDelivery: number;
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  addToCart: (product: Product, quantity?: number, selectedColor?: string, openCart?: boolean) => void;
  updateQuantity: (productId: number, selectedColor: string, quantity: number) => void;
  removeItem: (productId: number, selectedColor: string) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

function loadCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { settings, showToast } = useStore();
  const [items, setItems] = useState<CartItem[]>(loadCart);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(items));
    } catch {
      // ignore storage errors
    }
  }, [items]);

  const openDrawer = useCallback(() => setIsDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setIsDrawerOpen(false), []);

  const addToCart = useCallback(
    (product: Product, quantity = 1, selectedColor?: string, openCart = false) => {
      if (product.stock <= 0) {
        showToast('This toy is currently out of stock.', 'error');
        return;
      }
      const color = selectedColor || product.colors[0] || '';
      setItems((prev) => {
        const idx = prev.findIndex((i) => i.productId === product.id && i.selectedColor === color);
        if (idx >= 0) {
          const next = [...prev];
          const updatedQty = Math.min(product.stock, next[idx].quantity + quantity);
          next[idx] = { ...next[idx], quantity: updatedQty, price: product.effective_price, stock: product.stock };
          return next;
        }
        return [
          ...prev,
          {
            productId: product.id,
            slug: product.slug,
            name: product.name,
            brand: product.brand,
            image: product.images[0] || '',
            price: product.effective_price,
            originalPrice: product.price,
            quantity: Math.min(product.stock, Math.max(1, quantity)),
            selectedColor: color,
            stock: product.stock,
          },
        ];
      });
      showToast(`Added "${product.name}" to your cart!`);
      if (openCart) setIsDrawerOpen(true);
    },
    [showToast]
  );

  const updateQuantity = useCallback((productId: number, selectedColor: string, quantity: number) => {
    setItems((prev) =>
      prev
        .map((item) => {
          if (item.productId === productId && item.selectedColor === selectedColor) {
            const clamped = Math.min(Math.max(0, quantity), item.stock || 50);
            return { ...item, quantity: clamped };
          }
          return item;
        })
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const removeItem = useCallback(
    (productId: number, selectedColor: string) => {
      setItems((prev) =>
        prev.filter((i) => !(i.productId === productId && i.selectedColor === selectedColor))
      );
      showToast('Removed item from cart', 'info');
    },
    [showToast]
  );

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const itemCount = useMemo(() => items.reduce((s, i) => s + i.quantity, 0), [items]);
  const subtotal = useMemo(() => items.reduce((s, i) => s + i.price * i.quantity, 0), [items]);
  const freeThreshold = settings.free_delivery_threshold || 0;
  const deliveryCharge = useMemo(() => {
    if (items.length === 0) return 0;
    if (freeThreshold > 0 && subtotal >= freeThreshold) return 0;
    return Number(settings.delivery_charge || 0);
  }, [items.length, subtotal, freeThreshold, settings.delivery_charge]);
  const total = subtotal + deliveryCharge;
  const amountToFreeDelivery = Math.max(0, freeThreshold - subtotal);

  return (
    <CartContext.Provider
      value={{
        items,
        itemCount,
        subtotal,
        deliveryCharge,
        total,
        amountToFreeDelivery,
        isDrawerOpen,
        openDrawer,
        closeDrawer,
        addToCart,
        updateQuantity,
        removeItem,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}
