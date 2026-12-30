import React, { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Upload, X, Loader2 } from 'lucide-react';
import { api, uploadImages } from '../../lib/api';
import type { Banner } from '../../types';
import { useStore } from '../../context/StoreContext';
import { setPageSEO } from '../../lib/seo';

export const AdminHomepage: React.FC = () => {
  setPageSEO('Homepage & Banners — Admin');
  const { showToast } = useStore();
  const [banners, setBanners] = useState<Banner[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [type, setType] = useState<'hero' | 'promo'>('hero');
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [badgeText, setBadgeText] = useState('');
  const [ctaText, setCtaText] = useState('Shop Now');
  const [ctaLink, setCtaLink] = useState('/shop');
  const [image, setImage] = useState('');
  const [bgColor, setBgColor] = useState('#FFF4EC');
  const [sortOrder, setSortOrder] = useState(1);
  const [isActive, setIsActive] = useState(true);
  const [uploading, setUploading] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api<{ banners: Banner[] }>('/api/admin/banners', { auth: true });
      setBanners(res.banners);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openCreate = (t: 'hero' | 'promo') => {
    setEditingId(null);
    setType(t); setTitle(''); setSubtitle(''); setBadgeText(''); setCtaText('Shop Now'); setCtaLink('/shop');
    setImage(''); setBgColor('#FFF4EC'); setSortOrder(banners.length + 1); setIsActive(true);
    setModalOpen(true);
  };

  const openEdit = (b: Banner) => {
    setEditingId(b.id);
    setType(b.type); setTitle(b.title); setSubtitle(b.subtitle); setBadgeText(b.badge_text);
    setCtaText(b.cta_text); setCtaLink(b.cta_link); setImage(b.image); setBgColor(b.bg_color);
    setSortOrder(b.sort_order); setIsActive(b.is_active);
    setModalOpen(true);
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.length) return;
    setUploading(true);
    try {
      const urls = await uploadImages(e.target.files);
      if (urls[0]) setImage(urls[0]);
      showToast('Banner image uploaded!');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Upload failed', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      type, title, subtitle, badge_text: badgeText, cta_text: ctaText, cta_link: ctaLink,
      image, bg_color: bgColor, sort_order: Number(sortOrder), is_active: isActive,
    };
    try {
      if (editingId) {
        await api(`/api/admin/banners/${editingId}`, { method: 'PUT', auth: true, body: JSON.stringify(payload) });
        showToast('Banner updated!');
      } else {
        await api('/api/admin/banners', { method: 'POST', auth: true, body: JSON.stringify(payload) });
        showToast('Banner created!');
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Save failed', 'error');
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Delete this banner?')) return;
    await api(`/api/admin/banners/${id}`, { method: 'DELETE', auth: true });
    showToast('Banner deleted.');
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#17203A]">Homepage &amp; Banners</h1>
          <p className="text-sm text-slate-500">Manage hero slider slides and promotional cards displayed on the homepage.</p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => openCreate('hero')} className="inline-flex items-center gap-1.5 rounded-full bg-[#FF5E3A] px-4 py-2.5 text-xs font-bold text-white shadow-md">
            <Plus size={15} /> Hero Slide
          </button>
          <button type="button" onClick={() => openCreate('promo')} className="inline-flex items-center gap-1.5 rounded-full bg-[#17203A] px-4 py-2.5 text-xs font-bold text-white">
            <Plus size={15} /> Promo Banner
          </button>
        </div>
      </div>

      {loading ? (
        <div className="py-12 text-center"><Loader2 size={24} className="mx-auto animate-spin text-[#FF5E3A]" /></div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {banners.map((b) => (
            <div key={b.id} className="flex gap-4 rounded-3xl border border-slate-200/70 bg-white p-4 shadow-xs">
              <img src={b.image} alt="" className="h-24 w-24 shrink-0 rounded-2xl object-cover object-top" />
              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex items-center gap-2">
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold uppercase ${b.type === 'hero' ? 'bg-indigo-100 text-indigo-700' : 'bg-orange-100 text-[#FF5E3A]'}`}>
                    {b.type}
                  </span>
                  {!b.is_active && <span className="rounded-full bg-slate-200 px-2 py-0.5 text-[10px] font-bold">Inactive</span>}
                </div>
                <h3 className="mt-1 truncate font-display text-base font-bold text-[#17203A]">{b.title}</h3>
                <p className="line-clamp-2 text-xs text-slate-500">{b.subtitle}</p>
                <div className="mt-auto flex justify-end gap-2 pt-2">
                  <button type="button" onClick={() => openEdit(b)} className="rounded-lg bg-slate-100 p-1.5 text-slate-600 hover:bg-[#17203A] hover:text-white"><Pencil size={14} /></button>
                  <button type="button" onClick={() => handleDelete(b.id)} className="rounded-lg bg-rose-50 p-1.5 text-rose-500 hover:bg-rose-500 hover:text-white"><Trash2 size={14} /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs">
          <form onSubmit={handleSave} className="w-full max-w-lg space-y-3 rounded-[2rem] bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-[#17203A]">{editingId ? 'Edit Banner' : 'New Banner'}</h2>
              <button type="button" onClick={() => setModalOpen(false)} className="rounded-full bg-slate-100 p-2"><X size={18} /></button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <select value={type} onChange={(e) => setType(e.target.value as 'hero' | 'promo')} className="rounded-xl border border-slate-200 px-3 py-2 text-sm font-bold">
                <option value="hero">Hero Slider</option>
                <option value="promo">Promo Card</option>
              </select>
              <input placeholder="Badge Text" value={badgeText} onChange={(e) => setBadgeText(e.target.value)} className="rounded-xl border border-slate-200 px-3 py-2 text-xs" />
            </div>
            <input required placeholder="Headline Title" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
            <textarea rows={2} placeholder="Subtitle" value={subtitle} onChange={(e) => setSubtitle(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
            <div className="grid grid-cols-2 gap-3">
              <input placeholder="Button Text" value={ctaText} onChange={(e) => setCtaText(e.target.value)} className="rounded-xl border border-slate-200 px-3 py-2 text-xs" />
              <input placeholder="Button Link (/shop)" value={ctaLink} onChange={(e) => setCtaLink(e.target.value)} className="rounded-xl border border-slate-200 px-3 py-2 text-xs" />
            </div>
            <div className="flex items-center gap-2">
              <input required placeholder="Image URL" value={image} onChange={(e) => setImage(e.target.value)} className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs" />
              <label className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-[#17203A] px-3 py-2 text-xs font-bold text-white">
                {uploading ? <Loader2 size={12} className="animate-spin" /> : <Upload size={12} />} Upload
                <input type="file" accept="image/*" onChange={handleUpload} className="hidden" />
              </label>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input placeholder="Background CSS/Hex" value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="rounded-xl border border-slate-200 px-3 py-2 text-xs" />
              <input type="number" min={0} placeholder="Order" value={sortOrder} onChange={(e) => setSortOrder(Number(e.target.value))} className="rounded-xl border border-slate-200 px-3 py-2 text-xs" />
            </div>
            <label className="flex items-center gap-2 text-xs font-bold">
              <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} className="h-4 w-4 accent-[#FF5E3A]" />
              Active on homepage
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setModalOpen(false)} className="rounded-full border border-slate-200 px-4 py-2 text-xs font-bold">Cancel</button>
              <button type="submit" className="rounded-full bg-[#FF5E3A] px-5 py-2 text-xs font-bold text-white">Save Banner</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
