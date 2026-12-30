import React, { useEffect, useState } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  Search,
  Upload,
  Eye,
  EyeOff,
  X,
  Loader2,
  Star,
  Flame,
} from 'lucide-react';
import { api, uploadImages } from '../../lib/api';
import type { Category, Product } from '../../types';
import { useStore } from '../../context/StoreContext';
import { formatINR } from '../../lib/format';
import { setPageSEO } from '../../lib/seo';

interface ProductFormState {
  name: string;
  sku: string;
  category_id: number;
  brand: string;
  price: string;
  discount_price: string;
  stock: string;
  age_group: string;
  short_description: string;
  description: string;
  colorsText: string;
  featuresText: string;
  specsText: string;
  images: string[];
  is_featured: boolean;
  is_trending: boolean;
  is_bestseller: boolean;
  is_new_arrival: boolean;
  is_visible: boolean;
}

const emptyForm = (catId = 1): ProductFormState => ({
  name: '',
  sku: '',
  category_id: catId,
  brand: 'Baybee',
  price: '',
  discount_price: '',
  stock: '5',
  age_group: '2-6 Years',
  short_description: '',
  description: '',
  colorsText: 'Red, Black, Blue',
  featuresText: '',
  specsText: '',
  images: [],
  is_featured: false,
  is_trending: false,
  is_bestseller: false,
  is_new_arrival: true,
  is_visible: true,
});

export const AdminProducts: React.FC = () => {
  setPageSEO('Manage Products — Admin');
  const { showToast, refreshStore } = useStore();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<ProductFormState>(emptyForm());
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [manualImageUrl, setManualImageUrl] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const [pRes, cRes] = await Promise.all([
        api<{ products: Product[] }>(`/api/admin/products?search=${encodeURIComponent(search)}`, { auth: true }),
        api<{ categories: Category[] }>('/api/admin/categories', { auth: true }),
      ]);
      setProducts(pRes.products);
      setCategories(cRes.categories);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [search]);

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm(categories[0]?.id || 1));
    setModalOpen(true);
  };

  const openEdit = (p: Product) => {
    setEditingId(p.id);
    setForm({
      name: p.name,
      sku: p.sku,
      category_id: p.category_id,
      brand: p.brand,
      price: String(p.price),
      discount_price: p.discount_price ? String(p.discount_price) : '',
      stock: String(p.stock),
      age_group: p.age_group,
      short_description: p.short_description,
      description: p.description,
      colorsText: p.colors.join(', '),
      featuresText: p.features.join('\n'),
      specsText: Object.entries(p.specifications)
        .map(([k, v]) => `${k}: ${v}`)
        .join('\n'),
      images: p.images,
      is_featured: p.is_featured,
      is_trending: p.is_trending,
      is_bestseller: p.is_bestseller,
      is_new_arrival: p.is_new_arrival,
      is_visible: p.is_visible,
    });
    setModalOpen(true);
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.length) return;
    setUploading(true);
    try {
      const urls = await uploadImages(e.target.files);
      setForm((prev) => ({ ...prev, images: [...prev.images, ...urls] }));
      showToast(`Uploaded ${urls.length} image(s)!`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Upload failed', 'error');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const addManualImage = () => {
    const val = manualImageUrl.trim();
    if (!val) return;
    setForm((prev) => ({ ...prev, images: [...prev.images, val] }));
    setManualImageUrl('');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.images.length) {
      showToast('Please add at least one product image.', 'error');
      return;
    }
    const specs: Record<string, string> = {};
    form.specsText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean)
      .forEach((line) => {
        const idx = line.indexOf(':');
        if (idx > 0) {
          specs[line.slice(0, idx).trim()] = line.slice(idx + 1).trim();
        }
      });

    const payload = {
      name: form.name.trim(),
      sku: form.sku.trim(),
      category_id: Number(form.category_id),
      brand: form.brand.trim(),
      price: Number(form.price),
      discount_price: form.discount_price ? Number(form.discount_price) : null,
      stock: Number(form.stock),
      age_group: form.age_group.trim(),
      short_description: form.short_description.trim(),
      description: form.description.trim(),
      colors: form.colorsText.split(',').map((s) => s.trim()).filter(Boolean),
      features: form.featuresText.split('\n').map((s) => s.trim()).filter(Boolean),
      specifications: specs,
      images: form.images,
      is_featured: form.is_featured,
      is_trending: form.is_trending,
      is_bestseller: form.is_bestseller,
      is_new_arrival: form.is_new_arrival,
      is_visible: form.is_visible,
    };

    setSaving(true);
    try {
      if (editingId) {
        await api(`/api/admin/products/${editingId}`, {
          method: 'PUT',
          auth: true,
          body: JSON.stringify(payload),
        });
        showToast('Product updated! Storefront refreshed.');
      } else {
        await api('/api/admin/products', {
          method: 'POST',
          auth: true,
          body: JSON.stringify(payload),
        });
        showToast('New product added!');
      }
      setModalOpen(false);
      await loadData();
      refreshStore();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Save failed', 'error');
    } finally {
      setSaving(false);
    }
  };

  const toggleFlag = async (p: Product, field: 'is_featured' | 'is_trending' | 'is_visible') => {
    try {
      const res = await api<{ product: Product }>(`/api/admin/products/${p.id}/flags`, {
        method: 'PATCH',
        auth: true,
        body: JSON.stringify({ [field]: !p[field] }),
      });
      setProducts((prev) => prev.map((x) => (x.id === p.id ? res.product : x)));
      refreshStore();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Update failed', 'error');
    }
  };

  const handleDelete = async (p: Product) => {
    if (!window.confirm(`Delete "${p.name}" permanently?`)) return;
    try {
      await api(`/api/admin/products/${p.id}`, { method: 'DELETE', auth: true });
      setProducts((prev) => prev.filter((x) => x.id !== p.id));
      showToast('Product deleted.');
      refreshStore();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Delete failed', 'error');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#17203A]">Products ({products.length})</h1>
          <p className="text-sm text-slate-500">Any edits here reflect immediately on the live customer storefront.</p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-full bg-[#FF5E3A] px-5 py-2.5 text-sm font-bold text-white shadow-md hover:bg-[#E84824]"
        >
          <Plus size={17} />
          Add Product
        </button>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search name, code (MJ136N) or brand..."
          className="w-full rounded-full border border-slate-200 bg-white py-2.5 pl-11 pr-4 text-sm focus:border-[#FF5E3A] focus:outline-none"
        />
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-3xl border border-slate-200/70 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Stock</th>
                <th className="px-4 py-3">Flags</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center">
                    <Loader2 size={24} className="mx-auto animate-spin text-[#FF5E3A]" />
                  </td>
                </tr>
              ) : (
                products.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/60">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img src={p.images[0]} alt="" className="h-12 w-12 shrink-0 rounded-xl object-cover object-top" />
                        <div className="min-w-0">
                          <p className="max-w-[240px] truncate font-bold text-[#17203A]">{p.name}</p>
                          <p className="text-[11px] text-slate-400">{p.sku} • {p.brand}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs font-semibold text-slate-600">{p.category_name}</td>
                    <td className="px-4 py-3">
                      <p className="font-extrabold text-[#17203A]">{formatINR(p.effective_price)}</p>
                      {p.discount_price && (
                        <p className="text-[11px] text-slate-400 line-through">{formatINR(p.price)}</p>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${p.stock <= 3 ? 'bg-rose-100 text-rose-700' : p.stock <= 6 ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-700'}`}>
                        {p.stock}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          title="Toggle Featured"
                          onClick={() => toggleFlag(p, 'is_featured')}
                          className={`rounded-lg p-1.5 transition ${p.is_featured ? 'bg-amber-100 text-amber-600' : 'bg-slate-100 text-slate-400'}`}
                        >
                          <Star size={14} className={p.is_featured ? 'fill-amber-500' : ''} />
                        </button>
                        <button
                          type="button"
                          title="Toggle Trending"
                          onClick={() => toggleFlag(p, 'is_trending')}
                          className={`rounded-lg p-1.5 transition ${p.is_trending ? 'bg-orange-100 text-[#FF5E3A]' : 'bg-slate-100 text-slate-400'}`}
                        >
                          <Flame size={14} />
                        </button>
                        <button
                          type="button"
                          title="Toggle Visibility"
                          onClick={() => toggleFlag(p, 'is_visible')}
                          className={`rounded-lg p-1.5 transition ${p.is_visible ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-200 text-slate-500'}`}
                        >
                          {p.is_visible ? <Eye size={14} /> : <EyeOff size={14} />}
                        </button>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(p)}
                          className="rounded-xl bg-slate-100 p-2 text-slate-700 hover:bg-[#17203A] hover:text-white"
                          title="Edit"
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(p)}
                          className="rounded-xl bg-rose-50 p-2 text-rose-500 hover:bg-rose-500 hover:text-white"
                          title="Delete"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs">
          <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-[2rem] bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
              <h2 className="font-display text-xl font-bold text-[#17203A]">
                {editingId ? 'Edit Product' : 'Add New Product'}
              </h2>
              <button type="button" onClick={() => setModalOpen(false)} className="rounded-full bg-slate-100 p-2 text-slate-600">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSave} className="flex-1 space-y-4 overflow-y-auto p-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold">Product Name *</label>
                  <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold">Model Code / SKU</label>
                  <input value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} placeholder="e.g. MJ136N-FM" className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold">Category *</label>
                  <select value={form.category_id} onChange={(e) => setForm({ ...form, category_id: Number(e.target.value) })} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm">
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold">Brand *</label>
                  <input required value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold">Regular Price (₹) *</label>
                  <input type="number" required min={1} value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold">Discounted Price (₹)</label>
                  <input type="number" min={0} value={form.discount_price} onChange={(e) => setForm({ ...form, discount_price: e.target.value })} placeholder="Optional" className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold">Stock Quantity *</label>
                  <input type="number" required min={0} value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold">Age Group *</label>
                  <input required value={form.age_group} onChange={(e) => setForm({ ...form, age_group: e.target.value })} placeholder="2-6 Years" className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold">Colors (comma-separated)</label>
                <input value={form.colorsText} onChange={(e) => setForm({ ...form, colorsText: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold">Short Description</label>
                <input value={form.short_description} onChange={(e) => setForm({ ...form, short_description: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold">Full Description *</label>
                <textarea required rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-bold">Features (one per line)</label>
                  <textarea rows={3} value={form.featuresText} onChange={(e) => setForm({ ...form, featuresText: e.target.value })} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold">Specifications (Key: Value per line)</label>
                  <textarea rows={3} value={form.specsText} onChange={(e) => setForm({ ...form, specsText: e.target.value })} placeholder="Battery: 12V 12AH" className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs" />
                </div>
              </div>

              {/* Images Manager */}
              <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-extrabold text-[#17203A]">Product Images ({form.images.length})</p>
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#17203A] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#FF5E3A]">
                    {uploading ? <Loader2 size={13} className="animate-spin" /> : <Upload size={13} />}
                    Upload Images
                    <input type="file" multiple accept="image/*" onChange={handleUpload} className="hidden" />
                  </label>
                </div>

                <div className="mt-3 flex gap-2">
                  <input
                    value={manualImageUrl}
                    onChange={(e) => setManualImageUrl(e.target.value)}
                    placeholder="Or paste image URL / /products/..."
                    className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs"
                  />
                  <button type="button" onClick={addManualImage} className="rounded-xl bg-white px-3 py-1.5 text-xs font-bold text-[#17203A] ring-1 ring-slate-200">
                    Add
                  </button>
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                  {form.images.map((url, idx) => (
                    <div key={url + idx} className="relative h-16 w-16 overflow-hidden rounded-xl border border-slate-200 bg-white">
                      <img src={url} alt="" className="h-full w-full object-cover" />
                      <button
                        type="button"
                        onClick={() => setForm((prev) => ({ ...prev, images: prev.images.filter((_, i) => i !== idx) }))}
                        className="absolute right-0.5 top-0.5 rounded-full bg-rose-500 p-0.5 text-white"
                      >
                        <X size={11} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Flags */}
              <div className="flex flex-wrap gap-4 text-xs font-bold text-slate-700">
                {[
                  ['is_featured', 'Featured'],
                  ['is_trending', 'Trending'],
                  ['is_bestseller', 'Bestseller'],
                  ['is_new_arrival', 'New Arrival'],
                  ['is_visible', 'Visible on Store'],
                ].map(([key, label]) => (
                  <label key={key} className="flex cursor-pointer items-center gap-1.5">
                    <input
                      type="checkbox"
                      checked={Boolean(form[key as keyof ProductFormState])}
                      onChange={(e) => setForm({ ...form, [key]: e.target.checked })}
                      className="h-4 w-4 accent-[#FF5E3A]"
                    />
                    {label}
                  </label>
                ))}
              </div>

              <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
                <button type="button" onClick={() => setModalOpen(false)} className="rounded-full border border-slate-200 px-5 py-2.5 text-xs font-bold text-slate-600">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="inline-flex items-center gap-2 rounded-full bg-[#FF5E3A] px-6 py-2.5 text-xs font-bold text-white shadow-md hover:bg-[#E84824] disabled:opacity-60">
                  {saving && <Loader2 size={14} className="animate-spin" />}
                  {editingId ? 'Save Changes' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
