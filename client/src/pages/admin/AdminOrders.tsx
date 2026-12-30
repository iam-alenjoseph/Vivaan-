import React, { useEffect, useState } from 'react';
import {
  Search,
  Plus,
  Eye,
  X,
  MessageCircle,
  Loader2,
  Trash2,
} from 'lucide-react';
import { api } from '../../lib/api';
import type { Order, OrderStatus, Product } from '../../types';
import { useStore } from '../../context/StoreContext';
import {
  formatINR,
  formatDateTime,
  ORDER_STATUS_META,
  buildWhatsAppChatUrl,
} from '../../lib/format';
import { setPageSEO } from '../../lib/seo';

const STATUSES: OrderStatus[] = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];

export const AdminOrders: React.FC = () => {
  setPageSEO('Manage Orders — Admin');
  const { showToast } = useStore();
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [notesDraft, setNotesDraft] = useState('');
  const [statusDraft, setStatusDraft] = useState<OrderStatus>('pending');
  const [savingStatus, setSavingStatus] = useState(false);

  // Manual order modal
  const [createOpen, setCreateOpen] = useState(false);
  const [mName, setMName] = useState('');
  const [mPhone, setMPhone] = useState('');
  const [mAddress, setMAddress] = useState('');
  const [mInstructions, setMInstructions] = useState('');
  const [mProductId, setMProductId] = useState<number>(0);
  const [mQty, setMQty] = useState(1);
  const [mColor, setMColor] = useState('');
  const [mSource, setMSource] = useState<'whatsapp' | 'manual' | 'phone' | 'in_store'>('whatsapp');
  const [mStatus, setMStatus] = useState<OrderStatus>('confirmed');

  const loadOrders = async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (search.trim()) qs.set('search', search.trim());
      if (statusFilter !== 'all') qs.set('status', statusFilter);
      const res = await api<{ orders: Order[] }>(`/api/admin/orders?${qs.toString()}`, { auth: true });
      setOrders(res.orders);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, [search, statusFilter]);

  useEffect(() => {
    api<{ products: Product[] }>('/api/admin/products', { auth: true }).then((r) => {
      setProducts(r.products);
      if (r.products[0]) setMProductId(r.products[0].id);
    });
  }, []);

  const openDetails = (ord: Order) => {
    setSelectedOrder(ord);
    setStatusDraft(ord.status);
    setNotesDraft(ord.admin_notes || '');
  };

  const handleUpdateOrder = async () => {
    if (!selectedOrder) return;
    setSavingStatus(true);
    try {
      const res = await api<{ order: Order }>(`/api/admin/orders/${selectedOrder.id}`, {
        method: 'PATCH',
        auth: true,
        body: JSON.stringify({ status: statusDraft, admin_notes: notesDraft }),
      });
      setOrders((prev) => prev.map((o) => (o.id === res.order.id ? res.order : o)));
      setSelectedOrder(res.order);
      showToast('Order updated!');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Update failed', 'error');
    } finally {
      setSavingStatus(false);
    }
  };

  const handleDeleteOrder = async (ord: Order) => {
    if (!window.confirm(`Delete order ${ord.order_ref}?`)) return;
    try {
      await api(`/api/admin/orders/${ord.id}`, { method: 'DELETE', auth: true });
      setOrders((prev) => prev.filter((o) => o.id !== ord.id));
      if (selectedOrder?.id === ord.id) setSelectedOrder(null);
      showToast('Order deleted.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Only admins can delete orders.', 'error');
    }
  };

  const handleCreateManualOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api<{ order: Order }>('/api/admin/orders', {
        method: 'POST',
        auth: true,
        body: JSON.stringify({
          customer_name: mName,
          phone: mPhone,
          address: mAddress,
          instructions: mInstructions,
          source: mSource,
          status: mStatus,
          items: [{ product_id: mProductId, quantity: mQty, selected_color: mColor }],
        }),
      });
      setOrders((prev) => [res.order, ...prev]);
      setCreateOpen(false);
      setMName(''); setMPhone(''); setMAddress(''); setMInstructions(''); setMQty(1); setMColor('');
      showToast(`Order ${res.order.order_ref} recorded!`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to create order', 'error');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#17203A]">Orders ({orders.length})</h1>
          <p className="text-sm text-slate-500">Review WhatsApp enquiries, update delivery status, or log manual orders.</p>
        </div>
        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-5 py-2.5 text-sm font-bold text-white shadow-md hover:bg-[#1FB858]"
        >
          <Plus size={17} />
          Log WhatsApp Order
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px] max-w-md">
          <Search size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order ref, name, or phone..."
            className="w-full rounded-full border border-slate-200 bg-white py-2.5 pl-11 pr-4 text-sm focus:border-[#FF5E3A] focus:outline-none"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-full border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-[#17203A]"
        >
          <option value="all">All Statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>{ORDER_STATUS_META[s].label}</option>
          ))}
        </select>
      </div>

      {/* Orders Table */}
      <div className="overflow-hidden rounded-3xl border border-slate-200/70 bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3">Order Ref</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Items</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Source</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan={7} className="py-12 text-center"><Loader2 size={24} className="mx-auto animate-spin text-[#FF5E3A]" /></td></tr>
              ) : orders.length === 0 ? (
                <tr><td colSpan={7} className="py-10 text-center text-slate-500">No orders match your filters.</td></tr>
              ) : (
                orders.map((ord) => {
                  const meta = ORDER_STATUS_META[ord.status] || ORDER_STATUS_META.pending;
                  return (
                    <tr key={ord.id} className="hover:bg-slate-50/60">
                      <td className="px-4 py-3">
                        <p className="font-mono text-xs font-bold text-[#17203A]">{ord.order_ref}</p>
                        <p className="text-[11px] text-slate-400">{formatDateTime(ord.created_at)}</p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-bold text-[#17203A]">{ord.customer_name}</p>
                        <p className="text-xs text-slate-500">{ord.phone}</p>
                      </td>
                      <td className="px-4 py-3 text-xs font-semibold text-slate-600">
                        {ord.items.reduce((s, i) => s + i.quantity, 0)} item(s)
                      </td>
                      <td className="px-4 py-3 font-extrabold text-[#17203A]">{formatINR(ord.total)}</td>
                      <td className="px-4 py-3 text-[11px] font-bold uppercase text-slate-500">{ord.source}</td>
                      <td className="px-4 py-3">
                        <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-extrabold uppercase ${meta.badgeClass}`}>
                          {meta.label}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex gap-1.5">
                          <button type="button" onClick={() => openDetails(ord)} className="rounded-xl bg-slate-100 p-2 text-[#17203A] hover:bg-[#17203A] hover:text-white">
                            <Eye size={15} />
                          </button>
                          <button type="button" onClick={() => handleDeleteOrder(ord)} className="rounded-xl bg-rose-50 p-2 text-rose-500 hover:bg-rose-500 hover:text-white">
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs">
          <div className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-[2rem] bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
              <div>
                <h2 className="font-display text-xl font-bold text-[#17203A]">{selectedOrder.order_ref}</h2>
                <p className="text-xs text-slate-400">{formatDateTime(selectedOrder.created_at)}</p>
              </div>
              <button type="button" onClick={() => setSelectedOrder(null)} className="rounded-full bg-slate-100 p-2 text-slate-600"><X size={18} /></button>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto p-6">
              <div className="rounded-2xl bg-slate-50 p-4 text-sm">
                <p className="font-extrabold text-[#17203A]">{selectedOrder.customer_name}</p>
                <p className="text-slate-600">{selectedOrder.phone}</p>
                <p className="mt-1 text-slate-600">{selectedOrder.address}</p>
                {selectedOrder.instructions && (
                  <p className="mt-2 text-xs italic text-amber-800">Note: {selectedOrder.instructions}</p>
                )}
                <a
                  href={buildWhatsAppChatUrl(selectedOrder.phone, `Hi ${selectedOrder.customer_name}, regarding your VIVAAN order ${selectedOrder.order_ref}: `)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#25D366] px-4 py-1.5 text-xs font-bold text-white"
                >
                  <MessageCircle size={14} /> Message Customer on WhatsApp
                </a>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-extrabold uppercase tracking-wider text-slate-400">Ordered Items</p>
                {selectedOrder.items.map((it) => (
                  <div key={it.id} className="flex items-center gap-3 rounded-xl border border-slate-100 p-2.5">
                    <img src={it.product_image || '/products/mj136n-fm-rubico-jeep.jpeg'} alt="" className="h-12 w-12 rounded-lg object-cover object-top" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-bold text-[#17203A]">{it.product_name}</p>
                      <p className="text-[11px] text-slate-500">{it.selected_color ? `${it.selected_color} • ` : ''}{it.quantity} × {formatINR(it.unit_price)}</p>
                    </div>
                    <span className="text-xs font-extrabold">{formatINR(it.line_total)}</span>
                  </div>
                ))}
                <div className="flex justify-between pt-2 text-sm font-extrabold text-[#17203A]">
                  <span>Total (incl. delivery {formatINR(selectedOrder.delivery_charge)})</span>
                  <span>{formatINR(selectedOrder.total)}</span>
                </div>
              </div>

              <div className="space-y-3 rounded-2xl border border-orange-100 bg-orange-50/40 p-4">
                <div>
                  <label className="mb-1 block text-xs font-extrabold">Update Status</label>
                  <select value={statusDraft} onChange={(e) => setStatusDraft(e.target.value as OrderStatus)} className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-bold">
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>{ORDER_STATUS_META[s].label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-extrabold">Admin Notes</label>
                  <textarea rows={2} value={notesDraft} onChange={(e) => setNotesDraft(e.target.value)} className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs" />
                </div>
                <button type="button" disabled={savingStatus} onClick={handleUpdateOrder} className="inline-flex items-center gap-2 rounded-full bg-[#17203A] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#FF5E3A]">
                  {savingStatus && <Loader2 size={13} className="animate-spin" />}
                  Save Order Update
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Manual Order Modal */}
      {createOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs">
          <form onSubmit={handleCreateManualOrder} className="w-full max-w-lg space-y-4 rounded-[2rem] bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-[#17203A]">Log WhatsApp / Manual Order</h2>
              <button type="button" onClick={() => setCreateOpen(false)} className="rounded-full bg-slate-100 p-2"><X size={18} /></button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input required placeholder="Customer Name" value={mName} onChange={(e) => setMName(e.target.value)} className="rounded-xl border border-slate-200 px-3 py-2 text-sm" />
              <input required placeholder="Phone Number" value={mPhone} onChange={(e) => setMPhone(e.target.value)} className="rounded-xl border border-slate-200 px-3 py-2 text-sm" />
            </div>
            <textarea required rows={2} placeholder="Delivery Address" value={mAddress} onChange={(e) => setMAddress(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
            <div className="grid grid-cols-3 gap-2">
              <select value={mProductId} onChange={(e) => setMProductId(Number(e.target.value))} className="col-span-2 rounded-xl border border-slate-200 px-3 py-2 text-xs">
                {products.map((p) => (
                  <option key={p.id} value={p.id}>{p.name} ({formatINR(p.effective_price)})</option>
                ))}
              </select>
              <input type="number" min={1} value={mQty} onChange={(e) => setMQty(Number(e.target.value))} className="rounded-xl border border-slate-200 px-3 py-2 text-sm" />
            </div>
            <div className="grid grid-cols-3 gap-2">
              <input placeholder="Color" value={mColor} onChange={(e) => setMColor(e.target.value)} className="rounded-xl border border-slate-200 px-3 py-2 text-xs" />
              <select value={mSource} onChange={(e) => setMSource(e.target.value as 'whatsapp' | 'manual' | 'phone' | 'in_store')} className="rounded-xl border border-slate-200 px-2 py-2 text-xs">
                <option value="whatsapp">WhatsApp</option>
                <option value="phone">Phone</option>
                <option value="in_store">In-Store</option>
                <option value="manual">Manual</option>
              </select>
              <select value={mStatus} onChange={(e) => setMStatus(e.target.value as OrderStatus)} className="rounded-xl border border-slate-200 px-2 py-2 text-xs">
                {STATUSES.map((s) => <option key={s} value={s}>{ORDER_STATUS_META[s].label}</option>)}
              </select>
            </div>
            <input placeholder="Optional note" value={mInstructions} onChange={(e) => setMInstructions(e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs" />
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setCreateOpen(false)} className="rounded-full border border-slate-200 px-4 py-2 text-xs font-bold">Cancel</button>
              <button type="submit" className="rounded-full bg-[#25D366] px-5 py-2 text-xs font-bold text-white">Save Order</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
