import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Trash2, Plus, Minus, ArrowRight, MessageCircle, Truck } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useStore } from '../context/StoreContext';
import { EmptyState } from '../components/EmptyState';
import { formatINR } from '../lib/format';
import { setPageSEO } from '../lib/seo';

export const CartPage: React.FC = () => {
  setPageSEO('Shopping Cart');
  const {
    items,
    itemCount,
    subtotal,
    deliveryCharge,
    total,
    amountToFreeDelivery,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();
  const { settings } = useStore();

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        <EmptyState
          icon={ShoppingBag}
          title="Your shopping cart is empty"
          description="Looks like you haven’t added any 4×4 electric jeeps or ride-on trucks yet. Explore our collection and pick your favourite!"
          actionLabel="Browse All Models"
          actionTo="/shop"
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#17203A] sm:text-4xl">
            Shopping Cart ({itemCount})
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Review your items and proceed to send your order via WhatsApp.
          </p>
        </div>
        <button
          type="button"
          onClick={clearCart}
          className="text-xs font-bold text-rose-500 hover:underline"
        >
          Clear Cart
        </button>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          {settings.free_delivery_threshold > 0 && (
            <div className="flex items-center gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-900">
              <Truck size={18} className="shrink-0 text-emerald-600" />
              {amountToFreeDelivery > 0 ? (
                <span>
                  Add <strong>{formatINR(amountToFreeDelivery)}</strong> more for FREE delivery!
                </span>
              ) : (
                <span>Awesome! Your order qualifies for <strong>FREE delivery</strong>.</span>
              )}
            </div>
          )}

          {items.map((item) => (
            <div
              key={`${item.productId}-${item.selectedColor}`}
              className="flex flex-col gap-4 rounded-3xl border border-orange-100 bg-white p-4 shadow-toy sm:flex-row sm:items-center"
            >
              <Link
                to={`/product/${item.slug}`}
                className="h-28 w-full shrink-0 overflow-hidden rounded-2xl bg-orange-50 sm:w-28"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className="h-full w-full object-cover object-top"
                />
              </Link>

              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  {item.brand}
                </p>
                <Link
                  to={`/product/${item.slug}`}
                  className="mt-0.5 block font-display text-lg font-bold text-[#17203A] hover:text-[#FF5E3A]"
                >
                  {item.name}
                </Link>
                {item.selectedColor && (
                  <p className="mt-0.5 text-xs font-medium text-slate-500">
                    Selected Color: <span className="font-bold text-[#17203A]">{item.selectedColor}</span>
                  </p>
                )}
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="text-base font-extrabold text-[#17203A]">
                    {formatINR(item.price)}
                  </span>
                  {item.originalPrice > item.price && (
                    <span className="text-xs text-slate-400 line-through">
                      {formatINR(item.originalPrice)}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                <div className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 p-0.5">
                  <button
                    type="button"
                    onClick={() => updateQuantity(item.productId, item.selectedColor, item.quantity - 1)}
                    aria-label="Decrease quantity"
                    className="rounded-full p-2 text-slate-600 hover:bg-white"
                  >
                    <Minus size={14} />
                  </button>
                  <span className="w-8 text-center text-sm font-bold">{item.quantity}</span>
                  <button
                    type="button"
                    onClick={() => updateQuantity(item.productId, item.selectedColor, item.quantity + 1)}
                    aria-label="Increase quantity"
                    className="rounded-full p-2 text-slate-600 hover:bg-white"
                  >
                    <Plus size={14} />
                  </button>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-lg font-extrabold text-[#17203A]">
                    {formatINR(item.price * item.quantity)}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeItem(item.productId, item.selectedColor)}
                    aria-label="Remove product"
                    className="rounded-xl bg-rose-50 p-2 text-rose-500 transition hover:bg-rose-500 hover:text-white"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))}

          <Link
            to="/shop"
            className="inline-flex items-center gap-2 text-sm font-bold text-[#FF5E3A] hover:underline"
          >
            ← Continue Shopping
          </Link>
        </div>

        {/* Summary Card */}
        <aside className="lg:col-span-4">
          <div className="sticky top-24 rounded-3xl border border-orange-100 bg-white p-6 shadow-toy">
            <h2 className="font-display text-xl font-bold text-[#17203A]">Order Summary</h2>
            <div className="mt-4 space-y-2.5 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal ({itemCount} items)</span>
                <span className="font-bold text-[#17203A]">{formatINR(subtotal)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Delivery Charges</span>
                <span className={`font-bold ${deliveryCharge === 0 ? 'text-emerald-600' : 'text-[#17203A]'}`}>
                  {deliveryCharge === 0 ? 'FREE' : formatINR(deliveryCharge)}
                </span>
              </div>
              <div className="flex justify-between border-t border-dashed border-slate-200 pt-3 text-lg font-extrabold text-[#17203A]">
                <span>Grand Total</span>
                <span>{formatINR(total)}</span>
              </div>
            </div>

            <Link
              to="/checkout"
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-[#25D366] px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#25D366]/25 transition hover:bg-[#1FB858]"
            >
              <MessageCircle size={18} />
              Proceed to WhatsApp Ordering
              <ArrowRight size={15} />
            </Link>

            <p className="mt-3 text-center text-[11px] leading-relaxed text-slate-500">
              No online payment charged right now. Orders are confirmed only after you send the WhatsApp message and our team verifies availability.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
};
