import React from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Plus, Minus, Trash2, ShoppingBag, MessageCircle, Truck } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../lib/format';

export const CartDrawer: React.FC = () => {
  const {
    items,
    itemCount,
    subtotal,
    deliveryCharge,
    total,
    amountToFreeDelivery,
    isDrawerOpen,
    closeDrawer,
    updateQuantity,
    removeItem,
  } = useCart();
  const { settings } = useStore();

  const freeThreshold = settings.free_delivery_threshold || 0;
  const progress = freeThreshold > 0 ? Math.min(100, (subtotal / freeThreshold) * 100) : 100;

  return (
    <AnimatePresence>
      {isDrawerOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeDrawer}
            className="fixed inset-0 z-50 bg-[#17203A]/45 backdrop-blur-xs"
          />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 320 }}
            className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col bg-[#FFFBF5] shadow-2xl"
            aria-label="Shopping Cart"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-orange-100 bg-white px-5 py-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-orange-50 text-[#FF5E3A]">
                  <ShoppingBag size={18} />
                </div>
                <div>
                  <h2 className="font-display text-lg font-bold text-[#17203A]">
                    Your Toy Bag
                  </h2>
                  <p className="text-xs font-medium text-slate-500">
                    {itemCount} {itemCount === 1 ? 'item' : 'items'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeDrawer}
                aria-label="Close cart"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-600 transition hover:bg-slate-200"
              >
                <X size={18} />
              </button>
            </div>

            {/* Free delivery bar */}
            {items.length > 0 && freeThreshold > 0 && (
              <div className="border-b border-orange-100 bg-emerald-50/70 px-5 py-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-emerald-900">
                  <Truck size={15} className="shrink-0 text-emerald-600" />
                  {amountToFreeDelivery > 0 ? (
                    <span>
                      Add <strong>{formatINR(amountToFreeDelivery)}</strong> more for{' '}
                      <strong>FREE delivery!</strong>
                    </span>
                  ) : (
                    <span>Yay! You unlocked <strong>FREE delivery!</strong></span>
                  )}
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-emerald-100">
                  <div
                    className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            )}

            {/* Items */}
            <div className="flex-1 overflow-y-auto px-5 py-4">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-3xl bg-orange-50 text-[#FF5E3A]">
                    <ShoppingBag size={34} />
                  </div>
                  <h3 className="font-display text-xl font-bold text-[#17203A]">
                    Your bag is empty
                  </h3>
                  <p className="mt-1.5 max-w-xs text-sm text-slate-500">
                    Explore our 4×4 electric jeeps, educational sets, and plush toys to start filling it up!
                  </p>
                  <Link
                    to="/shop"
                    onClick={closeDrawer}
                    className="mt-6 rounded-full bg-[#FF5E3A] px-6 py-3 text-sm font-bold text-white shadow-md shadow-[#FF5E3A]/25 hover:bg-[#E84824]"
                  >
                    Browse Toys
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {items.map((item) => (
                    <div
                      key={`${item.productId}-${item.selectedColor}`}
                      className="flex gap-3.5 rounded-2xl border border-orange-100/80 bg-white p-3 shadow-xs"
                    >
                      <Link
                        to={`/product/${item.slug}`}
                        onClick={closeDrawer}
                        className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-orange-50"
                      >
                        <img
                          src={item.image || '/images/cat-educational.jpg'}
                          alt={item.name}
                          className="h-full w-full object-cover"
                        />
                      </Link>
                      <div className="flex min-w-0 flex-1 flex-col">
                        <div className="flex items-start justify-between gap-2">
                          <Link
                            to={`/product/${item.slug}`}
                            onClick={closeDrawer}
                            className="line-clamp-2 text-sm font-bold leading-tight text-[#17203A] hover:text-[#FF5E3A]"
                          >
                            {item.name}
                          </Link>
                          <button
                            type="button"
                            onClick={() => removeItem(item.productId, item.selectedColor)}
                            aria-label="Remove item"
                            className="rounded-lg p-1 text-slate-400 transition hover:bg-rose-50 hover:text-rose-500"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                        {item.selectedColor && (
                          <span className="mt-0.5 text-[11px] font-medium text-slate-500">
                            Color: {item.selectedColor}
                          </span>
                        )}
                        <div className="mt-auto flex items-center justify-between pt-2">
                          <div className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50">
                            <button
                              type="button"
                              onClick={() =>
                                updateQuantity(item.productId, item.selectedColor, item.quantity - 1)
                              }
                              aria-label="Decrease quantity"
                              className="p-1.5 text-slate-600 hover:text-[#17203A]"
                            >
                              <Minus size={12} />
                            </button>
                            <span className="w-7 text-center text-xs font-bold text-[#17203A]">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                updateQuantity(item.productId, item.selectedColor, item.quantity + 1)
                              }
                              aria-label="Increase quantity"
                              className="p-1.5 text-slate-600 hover:text-[#17203A]"
                            >
                              <Plus size={12} />
                            </button>
                          </div>
                          <span className="text-sm font-extrabold text-[#17203A]">
                            {formatINR(item.price * item.quantity)}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="border-t border-orange-100 bg-white px-5 py-4 shadow-[0_-8px_24px_-12px_rgba(23,32,58,0.1)]">
                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between text-slate-600">
                    <span>Subtotal</span>
                    <span className="font-semibold text-[#17203A]">{formatINR(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Delivery</span>
                    <span className={`font-semibold ${deliveryCharge === 0 ? 'text-emerald-600' : 'text-[#17203A]'}`}>
                      {deliveryCharge === 0 ? 'FREE' : formatINR(deliveryCharge)}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-dashed border-slate-200 pt-2 text-base font-extrabold text-[#17203A]">
                    <span>Total</span>
                    <span>{formatINR(total)}</span>
                  </div>
                </div>
                <div className="mt-4 flex flex-col gap-2">
                  <Link
                    to="/checkout"
                    onClick={closeDrawer}
                    className="flex w-full items-center justify-center gap-2 rounded-full bg-[#25D366] px-5 py-3.5 text-sm font-bold text-white shadow-md shadow-[#25D366]/25 transition hover:bg-[#1FB858]"
                  >
                    <MessageCircle size={18} />
                    Proceed to WhatsApp Order
                  </Link>
                  <div className="flex gap-2">
                    <Link
                      to="/cart"
                      onClick={closeDrawer}
                      className="flex-1 rounded-full border border-slate-200 py-2.5 text-center text-xs font-bold text-[#17203A] transition hover:bg-slate-50"
                    >
                      View Full Cart
                    </Link>
                    <button
                      type="button"
                      onClick={closeDrawer}
                      className="flex-1 rounded-full bg-orange-50 py-2.5 text-center text-xs font-bold text-[#FF5E3A] transition hover:bg-orange-100"
                    >
                      Continue Shopping
                    </button>
                  </div>
                </div>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};
