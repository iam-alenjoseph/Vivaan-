import React from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { setPageSEO } from '../lib/seo';

interface LegalPageProps {
  type: 'privacy' | 'terms';
}

export const LegalPage: React.FC<LegalPageProps> = ({ type }) => {
  const { settings } = useStore();
  const isPrivacy = type === 'privacy';
  setPageSEO(isPrivacy ? 'Privacy Policy' : 'Terms & Conditions');

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <div className="rounded-[2rem] border border-orange-100 bg-white p-8 shadow-toy sm:p-12">
        <span className="inline-block rounded-full bg-orange-50 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-[#FF5E3A]">
          {settings.store_name} Legal
        </span>
        <h1 className="mt-3 font-display text-3xl font-bold text-[#17203A] sm:text-4xl">
          {isPrivacy ? 'Privacy Policy' : 'Terms & Conditions'}
        </h1>
        <p className="mt-2 text-xs text-slate-400">Last updated: December 2026</p>

        <div className="mt-6 space-y-5 text-sm leading-relaxed text-slate-600">
          {isPrivacy ? (
            <>
              <p>
                At <strong>{settings.store_name}</strong>, we respect your privacy. When you submit a WhatsApp order enquiry, contact form, or newsletter subscription, we collect only the information needed to respond to your request and coordinate delivery (such as your name, phone number, email address, and shipping address).
              </p>
              <h2 className="font-display text-lg font-bold text-[#17203A]">How We Use Your Details</h2>
              <p>
                Order enquiry details are used strictly to verify toy availability, confirm color selections, arrange safe shipping, and provide assembly assistance over WhatsApp. We never sell or rent customer details to third parties.
              </p>
              <h2 className="font-display text-lg font-bold text-[#17203A]">Local Storage</h2>
              <p>
                Your shopping cart, wishlist, and recently viewed models are stored locally in your browser so your selections stay intact when you return.
              </p>
              <h2 className="font-display text-lg font-bold text-[#17203A]">Contact</h2>
              <p>
                For privacy questions or data removal requests, email us at{' '}
                <a href={`mailto:${settings.email}`} className="font-bold text-[#FF5E3A]">
                  {settings.email}
                </a>.
              </p>
            </>
          ) : (
            <>
              <p>
                Welcome to <strong>{settings.store_name}</strong>. By browsing our catalog and placing an order enquiry via WhatsApp, you agree to the terms below.
              </p>
              <h2 className="font-display text-lg font-bold text-[#17203A]">WhatsApp Order Confirmation</h2>
              <p>
                Submitting checkout on our website creates a <strong>pending order enquiry</strong> and opens WhatsApp with your pre-filled cart. An order is confirmed only after you send the message and our team verifies stock, color preference, delivery charges, and payment arrangements.
              </p>
              <h2 className="font-display text-lg font-bold text-[#17203A]">Product Information &amp; Pricing</h2>
              <p>
                We showcase real catalog images of our in-stock ride-on models. Specifications and color availability may vary slightly by batch and are always re-confirmed personally before dispatch.
              </p>
              <h2 className="font-display text-lg font-bold text-[#17203A]">Delivery &amp; Support</h2>
              <p>{settings.delivery_info}</p>
            </>
          )}
        </div>

        <Link to="/" className="mt-8 inline-block text-sm font-bold text-[#FF5E3A] hover:underline">
          ← Back to Home
        </Link>
      </div>
    </div>
  );
};
