import React, { useState } from 'react';
import {
  Phone,
  Mail,
  MapPin,
  Clock,
  MessageCircle,
  Instagram,
  Facebook,
  Send,
  Loader2,
  CheckCircle2,
} from 'lucide-react';
import { api } from '../lib/api';
import { useStore } from '../context/StoreContext';
import { buildWhatsAppChatUrl } from '../lib/format';
import { setPageSEO } from '../lib/seo';

export const ContactPage: React.FC = () => {
  setPageSEO('Contact Us', 'Reach VIVAAN Toy Store via WhatsApp, phone, email, or visit our showroom.');
  const { settings, showToast } = useStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const waUrl = buildWhatsAppChatUrl(
    settings.whatsapp_number,
    `Hi ${settings.store_name}! I'm reaching out from your Contact page.`
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    try {
      const res = await api<{ message: string }>('/api/contact', {
        method: 'POST',
        body: JSON.stringify({ name, email, phone, subject, message }),
      });
      setSent(true);
      setName('');
      setEmail('');
      setPhone('');
      setSubject('');
      setMessage('');
      showToast(res.message);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to send message', 'error');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-10 text-center">
        <span className="inline-block rounded-full bg-orange-100 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-[#FF5E3A]">
          We’re Here to Help
        </span>
        <h1 className="mt-2 font-display text-4xl font-bold text-[#17203A] sm:text-5xl">
          Contact {settings.store_name}
        </h1>
        <p className="mx-auto mt-2 max-w-xl text-sm text-slate-600 sm:text-base">
          Need live photos, color availability, battery specs, or delivery estimates? Chat with our friendly team on WhatsApp or drop us a message below.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Details Column */}
        <div className="space-y-5 lg:col-span-5">
          <div className="rounded-[2rem] border border-orange-100 bg-white p-6 shadow-toy sm:p-8">
            <h2 className="font-display text-2xl font-bold text-[#17203A]">Store Information</h2>
            <div className="mt-5 space-y-4 text-sm">
              <div className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-orange-50 text-[#FF5E3A]">
                  <MapPin size={19} />
                </div>
                <div>
                  <p className="font-extrabold text-[#17203A]">Showroom Address</p>
                  <p className="mt-0.5 text-slate-600">{settings.address}</p>
                </div>
              </div>
              <div className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
                  <Phone size={19} />
                </div>
                <div>
                  <p className="font-extrabold text-[#17203A]">Phone Number</p>
                  <a href={`tel:${settings.contact_phone}`} className="text-slate-600 hover:text-[#FF5E3A]">
                    {settings.contact_phone}
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-teal-50 text-[#0EA5A4]">
                  <Mail size={19} />
                </div>
                <div>
                  <p className="font-extrabold text-[#17203A]">Email</p>
                  <a href={`mailto:${settings.email}`} className="text-slate-600 hover:text-[#FF5E3A]">
                    {settings.email}
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-indigo-50 text-[#4F46E5]">
                  <Clock size={19} />
                </div>
                <div>
                  <p className="font-extrabold text-[#17203A]">Opening Hours</p>
                  <p className="mt-0.5 text-slate-600">{settings.opening_hours}</p>
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[#25D366] px-5 py-3 text-sm font-bold text-white shadow-md transition hover:bg-[#1FB858]"
              >
                <MessageCircle size={18} />
                Chat on WhatsApp
              </a>
              {settings.instagram_url && (
                <a
                  href={settings.instagram_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-white text-[#17203A] hover:border-pink-400 hover:text-pink-600"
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
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-white text-[#17203A] hover:border-blue-500 hover:text-blue-600"
                >
                  <Facebook size={18} />
                </a>
              )}
            </div>
          </div>

          <div className="overflow-hidden rounded-[2rem] border border-orange-100 bg-white shadow-toy">
            <iframe
              title="VIVAAN Store Location"
              src={settings.maps_embed_url}
              className="h-64 w-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>

        {/* Contact Form */}
        <div className="lg:col-span-7">
          <div className="rounded-[2rem] border border-orange-100 bg-white p-6 shadow-toy sm:p-10">
            <h2 className="font-display text-2xl font-bold text-[#17203A]">
              Send an Enquiry
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Questions about bulk birthday orders, shipping timelines, or spare chargers? Write to us.
            </p>

            {sent && (
              <div className="mt-5 flex items-center gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-semibold text-emerald-800">
                <CheckCircle2 size={18} />
                Thank you! Your message has been sent to the VIVAAN team.
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-extrabold text-[#17203A]">Your Name *</label>
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Full name"
                    className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm focus:border-[#FF5E3A] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-extrabold text-[#17203A]">Email Address *</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm focus:border-[#FF5E3A] focus:outline-none"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-extrabold text-[#17203A]">Phone Number</label>
                  <input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm focus:border-[#FF5E3A] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-extrabold text-[#17203A]">Subject *</label>
                  <input
                    required
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="e.g. MJ136N color availability"
                    className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm focus:border-[#FF5E3A] focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-extrabold text-[#17203A]">Message *</label>
                <textarea
                  required
                  rows={5}
                  minLength={10}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us how we can help..."
                  className="w-full rounded-2xl border border-slate-200 px-4 py-3 text-sm focus:border-[#FF5E3A] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={sending}
                className="inline-flex items-center gap-2 rounded-full bg-[#FF5E3A] px-8 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#FF5E3A]/25 transition hover:bg-[#E84824] disabled:opacity-60"
              >
                {sending ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
                Send Message
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
