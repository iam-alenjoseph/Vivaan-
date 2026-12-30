import React, { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Upload, X, Loader2 } from 'lucide-react';
import { api, uploadImages } from '../../lib/api';
import type { Category } from '../../types';
import { useStore } from '../../context/StoreContext';
import { setPageSEO } from '../../lib/seo';

export const AdminCategories: React.FC = () => {
  setPageSEO('Manage Categories — Admin');
  const { showToast, refreshStore } = useStore();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState('');
  const [accentColor, setAccentColor] = useState('#FFF3EB');
  const [sortOrder, setSortOrder] = useState(0);
  const [isVisible, setIsVisible] = useState(true);
  const [uploading, setUploading] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api<{ categories: Category[] }>('/api/admin/categories', { auth: true });
      setCategories(res.categories);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setName(''); setDescription(''); setImage(''); setAccentColor('#FFF3EB'); setSortOrder(categories.length + 1); setIsVisible(true);
    setModalOpen(true);
  };

  const openEdit = (c: Category) => {
    setEditingId(c.id);
    setName(c.name); setDescription(c.description); setImage(c.image); setAccentColor(c.accent_color || '#FFF3EB'); setSortOrder(c.sort_order); setIsVisible(c.is_visible);
    setModalOpen(true);
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.length) return;
    setUploading(true);
    try {
      const urls = await uploadImages(e.target.files);
      if (urls[0]) setImage(urls[0]);
      showToast('Category image uploaded!');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Upload failed', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name: name.trim(),
      description: description.trim(),
      image: image.trim(),
      accent_color: accentColor,
      sort_order: Number(sortOrder),
      is_visible: isVisible,
    };
    try {
      if (editingId) {
        await api(`/api/admin/categories/${editingId}`, { method: 'PUT', auth: true, body: JSON.stringify(payload) });
        showToast('Category updated!');
      } else {
        await api('/api/admin/categories', { method: 'POST', auth: true, body: JSON.stringify(payload) });
        showToast('Category created!');
      }
      setModalOpen(false);
      await load();
      refreshStore();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Save failed', 'error');
    }
  };

  const handleDelete = async (c: Category) => {
    if (!window.confirm(`Delete category "${c.name}"?`)) return;
    try {
      await api(`/api/admin/categories/${c.id}`, { method: 'DELETE', auth: true });
      showToast('Category deleted.');
      await load();
      refreshStore();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Delete failed', 'error');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#17203A]">Categories ({categories.length})</h1>
          <p className="text-sm text-slate-500">Add, edit, reorder, or hide categories across the storefront.</p>
        </div>
        <button type="button" onClick={openCreate} className="inline-flex items-center gap-2 rounded-full bg-[#FF5E3A] px-5 py-2.5 text-sm font-bold text-white shadow-md hover:bg-[#E84824]">
          <Plus size={17} /> Add Category
        </button>
      </div>

      {loading ? (
        <div className="py-12 text-center"><Loader2 size={24} className="mx-auto animate-spin text-[#FF5E3A]" /></div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => (
            <div key={cat.id} className="flex flex-col rounded-3xl border border-slate-200/70 bg-white p-4 shadow-xs">
              <div className="flex items-center gap-3.5">
                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-2xl p-1" style={{ backgroundColor: cat.accent_color || '#FFF3EB' }}>
                  <img src={cat.image || '/products/mj136n-fm-rubico-jeep.jpeg'} alt="" className="h-full w-full rounded-xl object-cover object-top" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="truncate font-display text-base font-bold text-[#17203A]">{cat.name}</h3>
                    {!cat.is_visible && <span className="rounded-full bg-slate-200 px-2 py-0.5 text-[10px] font-bold text-slate-600">Hidden</span>}
                  </div>
                  <p className="text-xs text-slate-500">{cat.product_count} products • Order #{cat.sort_order}</p>
                </div>
              </div>
              <p className="mt-2.5 line-clamp-2 flex-1 text-xs text-slate-600">{cat.description}</p>
              <div className="mt-4 flex justify-end gap-2 border-t border-slate-100 pt-3">
                <button type="button" onClick={() => openEdit(cat)} className="inline-flex items-center gap-1 rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-[#17203A] hover:text-white">
                  <Pencil size={13} /> Edit
                </button>
                <button type="button" onClick={() => handleDelete(cat)} className="inline-flex items-center gap-1 rounded-xl bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-500 hover:bg-rose-500 hover:text-white">
                  <Trash2 size={13} /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs">
          <form onSubmit={handleSave} className="w-full max-w-md space-y-4 rounded-[2rem] bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-[#17203A]">{editingId ? 'Edit Category' : 'Add Category'}</h2>
              <button type="button" onClick={() => setModalOpen(false)} className="rounded-full bg-slate-100 p-2"><X size={18} /></button>
            </div>
            <input required placeholder="Category Name" value={name} onChange={(e) => setName(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
            <textarea rows={2} placeholder="Description" value={description} onChange={(e) => setDescription(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
            <div className="flex items-center gap-2">
              <input placeholder="Image URL" value={image} onChange={(e) => setImage(e.target.value)} className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs" />
              <label className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-[#17203A] px-3 py-2 text-xs font-bold text-white">
                {uploading ? <Loader2 size={12} className="animate-spin" /> : <Upload size={12} />}
                Upload
                <input type="file" accept="image/*" onChange={handleUpload} className="hidden" />
              </label>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-bold">Card Tint</label>
                <input type="color" value={accentColor} onChange={(e) => setAccentColor(e.target.value)} className="h-9 w-full rounded-lg border border-slate-200" />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold">Sort Order</label>
                <input type="number" min={0} value={sortOrder} onChange={(e) => setSortOrder(Number(e.target.value))} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
              </div>
            </div>
            <label className="flex items-center gap-2 text-xs font-bold">
              <input type="checkbox" checked={isVisible} onChange={(e) => setIsVisible(e.target.checked)} className="h-4 w-4 accent-[#FF5E3A]" />
              Visible on storefront
            </label>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setModalOpen(false)} className="rounded-full border border-slate-200 px-4 py-2 text-xs font-bold">Cancel</button>
              <button type="submit" className="rounded-full bg-[#FF5E3A] px-5 py-2 text-xs font-bold text-white">Save</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
