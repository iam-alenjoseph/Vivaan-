import React, { useEffect, useState } from 'react';
import { Save, Upload, Loader2, MessageCircle } from 'lucide-react';
import { api, uploadImages } from '../../lib/api';
import type { StoreSettings } from '../../types';
import { useStore } from '../../context/StoreContext';
import { useAuth } from '../../context/AuthContext';
import { setPageSEO } from '../../lib/seo';

export const AdminSettings: React.FC = () => {
  setPageSEO('Store Settings — Admin');
  const { showToast, refreshStore } = useStore();
  const { user } = useAuth();
  const [form, setForm] = useState<StoreSettings | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    api<{ settings: StoreSettings }>('/api/admin/settings', { auth: true }).then((res) =>
      setForm(res.settings)
    );
  }, []);

  if (!form) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 size={24} className="animate-spin text-[#FF5E3A]" />
      </div>
    );
  }

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.length) return;
    setUploading(true);
    try {
      const urls = await uploadImages(e.target.files);
      if (urls[0]) setForm({ ...form, logo_url: urls[0] });
      showToast('Logo uploaded!');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Upload failed', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api<{ settings: StoreSettings }>('/api/admin/settings', {
        method: 'PUT',
        auth: true,
        body: JSON.stringify(form),
      });
      setForm(res.settings);
      await refreshStore();
      showToast('Store settings saved & applied live!');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not save settings', 'error');
    } finally {
      setSaving(false);
    }
  };

  const isAdmin = user?.role === 'admin';

  return (
    <form onSubmit={handleSave} className="max-w-4xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#17203A]">Store Settings</h1>
          <p className="text-sm text-slate-500">
            Configure your WhatsApp number, contact info, delivery charges &amp; homepage banners.
          </p>
        </div>
        {isAdmin && (
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-full bg-[#FF5E3A] px-6 py-2.5 text-sm font-bold text-white shadow-md hover:bg-[#E84824] disabled:opacity-60"
          >
            {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
            Save Settings
          </button>
        )}
      </div>

      {!isAdmin && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-bold text-amber-800">
          Viewing in Staff mode. Only Administrators can modify global store settings.
        </div>
      )}

      {/* WhatsApp Highlight Card */}
      <div className="rounded-3xl border border-emerald-200 bg-emerald-50/60 p-6">
        <div className="mb-3 flex items-center gap-2 text-emerald-800">
          <MessageCircle size={20} />
          <h2 className="font-display text-lg font-bold">WhatsApp Ordering Configuration</h2>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-extrabold text-emerald-900">
              Shop WhatsApp Number (with country code) *
            </label>
            <input
              disabled={!isAdmin}
              required
              value={form.whatsapp_number}
              onChange={(e) => setForm({ ...form, whatsapp_number: e.target.value })}
              placeholder="918590455472"
              className="w-full rounded-xl border border-emerald-200 bg-white px-3.5 py-2.5 text-sm font-mono font-bold text-[#17203A]"
            />
            <p className="mt-1 text-[11px] text-emerald-700">Digits only (e.g. 918590455472 for +91 85904 55472).</p>
          </div>
          <div>
            <label className="mb-1 block text-xs font-extrabold text-emerald-900">
              Display Phone Number *
            </label>
            <input
              disabled={!isAdmin}
              required
              value={form.contact_phone}
              onChange={(e) => setForm({ ...form, contact_phone: e.target.value })}
              className="w-full rounded-xl border border-emerald-200 bg-white px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>
      </div>

      {/* Brand & Identity */}
      <div className="grid grid-cols-1 gap-4 rounded-3xl border border-slate-200/70 bg-white p-6 shadow-xs sm:grid-cols-2">
        <h2 className="font-display text-lg font-bold text-[#17203A] sm:col-span-2">Brand &amp; Contact</h2>
        <div>
          <label className="mb-1 block text-xs font-bold">Store Name</label>
          <input disabled={!isAdmin} required value={form.store_name} onChange={(e) => setForm({ ...form, store_name: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold">Contact Email</label>
          <input disabled={!isAdmin} type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-bold">Tagline</label>
          <input disabled={!isAdmin} value={form.tagline} onChange={(e) => setForm({ ...form, tagline: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-bold">Logo URL (optional)</label>
          <div className="flex gap-2">
            <input disabled={!isAdmin} value={form.logo_url} onChange={(e) => setForm({ ...form, logo_url: e.target.value })} placeholder="Leave empty for VIVAAN emblem" className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs" />
            {isAdmin && (
              <label className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-[#17203A] px-3 py-2 text-xs font-bold text-white">
                {uploading ? <Loader2 size={12} className="animate-spin" /> : <Upload size={12} />} Upload
                <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
              </label>
            )}
          </div>
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-bold">Physical Shop Address</label>
          <textarea disabled={!isAdmin} rows={2} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold">Opening Hours</label>
          <input disabled={!isAdmin} value={form.opening_hours} onChange={(e) => setForm({ ...form, opening_hours: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold">Google Maps Embed URL</label>
          <input disabled={!isAdmin} value={form.maps_embed_url} onChange={(e) => setForm({ ...form, maps_embed_url: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs" />
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold">Instagram URL</label>
          <input disabled={!isAdmin} value={form.instagram_url} onChange={(e) => setForm({ ...form, instagram_url: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs" />
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold">Facebook URL</label>
          <input disabled={!isAdmin} value={form.facebook_url} onChange={(e) => setForm({ ...form, facebook_url: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs" />
        </div>
      </div>

      {/* Delivery & Homepage Copy */}
      <div className="grid grid-cols-1 gap-4 rounded-3xl border border-slate-200/70 bg-white p-6 shadow-xs sm:grid-cols-2">
        <h2 className="font-display text-lg font-bold text-[#17203A] sm:col-span-2">Delivery &amp; Homepage Content</h2>
        <div>
          <label className="mb-1 block text-xs font-bold">Default Delivery Charge (₹)</label>
          <input disabled={!isAdmin} type="number" min={0} value={form.delivery_charge} onChange={(e) => setForm({ ...form, delivery_charge: Number(e.target.value) })} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
        </div>
        <div>
          <label className="mb-1 block text-xs font-bold">Free Delivery Above (₹)</label>
          <input disabled={!isAdmin} type="number" min={0} value={form.free_delivery_threshold} onChange={(e) => setForm({ ...form, free_delivery_threshold: Number(e.target.value) })} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-bold">Announcement Bar Text</label>
          <input disabled={!isAdmin} value={form.announcement_text} onChange={(e) => setForm({ ...form, announcement_text: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-bold">Homepage Spotlight Title</label>
          <input disabled={!isAdmin} value={form.homepage_promo_title} onChange={(e) => setForm({ ...form, homepage_promo_title: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-bold">Homepage Spotlight Subtitle</label>
          <textarea disabled={!isAdmin} rows={2} value={form.homepage_promo_subtitle} onChange={(e) => setForm({ ...form, homepage_promo_subtitle: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1 block text-xs font-bold">Delivery Information</label>
          <textarea disabled={!isAdmin} rows={2} value={form.delivery_info} onChange={(e) => setForm({ ...form, delivery_info: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
        </div>
      </div>
    </form>
  );
};
