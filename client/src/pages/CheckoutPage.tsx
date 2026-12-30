import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  MessageCircle,
  ShoppingBag,
  Copy,
  Check,
  AlertTriangle,
  ExternalLink,
  Loader2,
  ShieldCheck,
} from 'lucide-react';
import { api } from '../lib/api';
import { useCart } from '../context/CartContext';
import { useStore } from '../context/StoreContext';
import { EmptyState } from '../components/EmptyState';
import { formatINR, formatPhoneDisplay } from '../lib/format';
import { setPageSEO } from '../lib/seo';

interface EnquiryResult {
  order_ref: string;
  status: string;
  subtotal: number;
  delivery_charge: number;
  total: number;
  whatsapp_number: string;
  whatsapp_message: string;
  whatsapp_url: string;
}

export const CheckoutPage: React.FC = () => {
  setPageSEO('WhatsApp Checkout');
  const { items, subtotal, deliveryCharge, total, clearCart } = useCart();
  const { settings, showToast } = useStore();

  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [instructions, setInstructions] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<EnquiryResult | null>(null);
  const [copied, setCopied] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!items.length) return;
    setSubmitting(true);
    try {
      const res = await api<EnquiryResult>('/api/orders/enquiry', {
        method: 'POST',
        body: JSON.stringify({
          customer_name: customerName.trim(),
          phone: phone.trim(),
          address: address.trim(),
          instructions: instructions.trim(),
          items: items.map((i) => ({
            product_id: i.productId,
            quantity: i.quantity,
            selected_color: i.selectedColor,
          })),
        }),
      });
      setResult(res);
      clearCart();
      // Open official WhatsApp Click-to-Chat URL in new tab
      window.open(res.whatsapp_url, '_blank', 'noopener,noreferrer');
      showToast('WhatsApp message prepared! Please press Send in WhatsApp.', 'info');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not prepare order', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopy = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result.whatsapp_message);
      setCopied(true);
      showToast('Order message copied!');
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      showToast('Copy failed. Please select and copy manually.', 'error');
    }
  };

  if (result) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
        <div className="rounded-[2rem] border border-amber-200 bg-white p-6 shadow-toy sm:p-10">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
            <AlertTriangle size={28} />
          </div>

          <span className="inline-block rounded-full bg-amber-100 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-amber-800">
            Action Needed • Pending Verification
          </span>

          <h1 className="mt-3 font-display text-3xl font-bold text-[#17203A]">
            Send Your Message on WhatsApp
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Your order enquiry reference is{' '}
            <strong className="font-mono text-[#17203A]">{result.order_ref}</strong>.{' '}
            <strong>Your order is NOT confirmed yet</strong> — please review and press{' '}
            <strong>Send</strong> inside WhatsApp to{' '}
            <strong>{formatPhoneDisplay(result.whatsapp_number)}</strong> so our team can verify stock and confirm delivery.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href={result.whatsapp_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#25D366]/25 transition hover:bg-[#1FB858]"
            >
              <MessageCircle size={18} />
              Open WhatsApp Again
              <ExternalLink size={14} />
            </a>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-3.5 text-sm font-bold text-[#17203A] hover:bg-slate-50"
            >
              {copied ? <Check size={16} className="text-emerald-600" /> : <Copy size={16} />}
              {copied ? 'Copied!' : 'Copy Order Message'}
            </button>
          </div>

          <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <p className="mb-2 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
              Preview of Pre-Filled WhatsApp Message
            </p>
            <pre className="whitespace-pre-wrap font-sans text-xs leading-relaxed text-slate-700">
              {result.whatsapp_message}
            </pre>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5 text-sm">
            <span className="font-semibold text-slate-500">
              Estimated Total: <strong className="text-[#17203A]">{formatINR(result.total)}</strong>
            </span>
            <Link to="/shop" className="font-bold text-[#FF5E3A] hover:underline">
              Continue Browsing →
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        <EmptyState
          icon={ShoppingBag}
          title="No items to checkout yet"
          description="Add a ride-on jeep or truck to your bag first, then complete your details here to order on WhatsApp."
          actionLabel="Explore Models"
          actionTo="/shop"
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-emerald-800">
          <MessageCircle size={13} />
          WhatsApp Checkout
        </span>
        <h1 className="mt-2 font-display text-3xl font-bold text-[#17203A] sm:text-4xl">
          Complete Your Delivery Details
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          We’ll generate a neatly formatted order message and open WhatsApp ({formatPhoneDisplay(settings.whatsapp_number)}) for you to review and send.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-[2rem] border border-orange-100 bg-white p-6 shadow-toy lg:col-span-7 sm:p-8"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-extrabold text-[#17203A]">
                Customer Full Name *
              </label>
              <input
                type="text"
                required
                minLength={2}
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="e.g. Rohan Nair"
                className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm focus:border-[#FF5E3A] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-extrabold text-[#17203A]">
                Phone / WhatsApp Number *
              </label>
              <input
                type="tel"
                required
                minLength={8}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="e.g. +91 98470 12345"
                className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm focus:border-[#FF5E3A] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-extrabold text-[#17203A]">
              Full Delivery Address *
            </label>
            <textarea
              required
              rows={3}
              minLength={8}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="House/Flat No., Street, Landmark, City, State & PIN Code"
              className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm focus:border-[#FF5E3A] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-extrabold text-[#17203A]">
              Delivery Instructions (Optional)
            </label>
            <textarea
              rows={2}
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              placeholder="Preferred delivery time, birthday gift note, color alternative..."
              className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm focus:border-[#FF5E3A] focus:outline-none"
            />
          </div>

          <div className="flex items-start gap-2.5 rounded-2xl border border-amber-200/80 bg-amber-50/70 p-4 text-xs leading-relaxed text-amber-900">
            <ShieldCheck size={17} className="mt-0.5 shrink-0 text-amber-600" />
            <span>
              Clicking below saves an <strong>order enquiry</strong> and opens WhatsApp with your details. Your order is <strong>not confirmed</strong> until you send the message and {settings.store_name} confirms stock and payment details with you.
            </span>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-[#25D366] px-6 py-4 text-base font-extrabold text-white shadow-lg shadow-[#25D366]/30 transition hover:bg-[#1FB858] disabled:opacity-60"
          >
            {submitting ? (
              <Loader2 size={18} className="animate-spin" />
            ) : (
              <MessageCircle size={20} />
            )}
            Place Order via WhatsApp
          </button>
        </form>

        <aside className="lg:col-span-5">
          <div className="sticky top-24 rounded-[2rem] border border-orange-100 bg-white p-6 shadow-toy">
            <h2 className="font-display text-xl font-bold text-[#17203A]">Order Summary</h2>
            <div className="mt-4 max-h-80 space-y-3 overflow-y-auto pr-1">
              {items.map((item) => (
                <div
                  key={`${item.productId}-${item.selectedColor}`}
                  className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-orange-50/30 p-2.5"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-14 w-14 shrink-0 rounded-xl object-cover object-top"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-extrabold text-[#17203A]">{item.name}</p>
                    <p className="text-[11px] text-slate-500">
                      {item.selectedColor ? `${item.selectedColor} • ` : ''}Qty {item.quantity} × {formatINR(item.price)}
                    </p>
                  </div>
                  <span className="text-xs font-extrabold text-[#17203A]">
                    {formatINR(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-5 space-y-2 border-t border-slate-100 pt-4 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span className="font-bold text-[#17203A]">{formatINR(subtotal)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Delivery Charge</span>
                <span className={`font-bold ${deliveryCharge === 0 ? 'text-emerald-600' : 'text-[#17203A]'}`}>
                  {deliveryCharge === 0 ? 'FREE' : formatINR(deliveryCharge)}
                </span>
              </div>
              <div className="flex justify-between border-t border-dashed border-slate-200 pt-3 text-lg font-extrabold text-[#17203A]">
                <span>Grand Total</span>
                <span>{formatINR(total)}</span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
