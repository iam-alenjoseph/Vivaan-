import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Package,
  ShoppingCart,
  Clock,
  CheckCircle2,
  IndianRupee,
  AlertTriangle,
  Mail,
  Users,
  ArrowRight,
  Loader2,
} from 'lucide-react';
import { api } from '../../lib/api';
import type { Order, Product } from '../../types';
import { formatINR, formatDate, ORDER_STATUS_META } from '../../lib/format';
import { setPageSEO } from '../../lib/seo';

interface DashboardData {
  stats: {
    totalProducts: number;
    visibleProducts: number;
    totalCategories: number;
    totalOrders: number;
    pendingOrders: number;
    completedOrders: number;
    totalSales: number;
    newMessages: number;
    subscribers: number;
  };
  lowStockProducts: Product[];
  recentOrders: Order[];
  statusBreakdown: { status: string; count: number }[];
}

export const AdminOverview: React.FC = () => {
  setPageSEO('Admin Dashboard Overview');
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api<DashboardData>('/api/admin/dashboard', { auth: true })
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  if (loading || !data) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 size={28} className="animate-spin text-[#FF5E3A]" />
      </div>
    );
  }

  const s = data.stats;
  const kpis = [
    { label: 'Total Products', value: s.totalProducts, sub: `${s.visibleProducts} visible`, icon: Package, color: 'bg-indigo-50 text-indigo-600' },
    { label: 'Total Orders', value: s.totalOrders, sub: 'All enquiries', icon: ShoppingCart, color: 'bg-sky-50 text-sky-600' },
    { label: 'Pending Orders', value: s.pendingOrders, sub: 'Need confirmation', icon: Clock, color: 'bg-amber-50 text-amber-600' },
    { label: 'Completed Orders', value: s.completedOrders, sub: 'Delivered', icon: CheckCircle2, color: 'bg-emerald-50 text-emerald-600' },
    { label: 'Total Sales Recorded', value: formatINR(s.totalSales), sub: 'Confirmed + shipped + delivered', icon: IndianRupee, color: 'bg-orange-50 text-[#FF5E3A]' },
    { label: 'New Messages', value: s.newMessages, sub: `${s.subscribers} subscribers`, icon: Mail, color: 'bg-rose-50 text-rose-600' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-[#17203A]">Dashboard Overview</h1>
        <p className="mt-1 text-sm text-slate-500">Live snapshot of your VIVAAN store inventory, WhatsApp enquiries &amp; sales.</p>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="flex items-center gap-4 rounded-3xl border border-slate-200/70 bg-white p-5 shadow-xs"
            >
              <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${kpi.color}`}>
                <Icon size={22} />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">{kpi.label}</p>
                <p className="mt-0.5 text-2xl font-extrabold text-[#17203A]">{kpi.value}</p>
                <p className="text-[11px] font-medium text-slate-500">{kpi.sub}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Status Breakdown */}
      {data.statusBreakdown.length > 0 && (
        <div className="rounded-3xl border border-slate-200/70 bg-white p-5 shadow-xs">
          <h2 className="font-display text-lg font-bold text-[#17203A]">Order Pipeline Breakdown</h2>
          <div className="mt-4 flex flex-wrap gap-3">
            {data.statusBreakdown.map((item) => {
              const meta = ORDER_STATUS_META[item.status] || {
                label: item.status,
                badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
              };
              return (
                <div
                  key={item.status}
                  className={`flex items-center gap-2 rounded-2xl border px-4 py-2 text-xs font-bold ${meta.badgeClass}`}
                >
                  <span>{meta.label}</span>
                  <span className="rounded-full bg-white/80 px-2 py-0.5 text-[11px] font-extrabold">
                    {item.count}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Recent Orders */}
        <div className="rounded-3xl border border-slate-200/70 bg-white p-5 shadow-xs xl:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-[#17203A]">Recent Orders</h2>
            <Link to="/admin/orders" className="inline-flex items-center gap-1 text-xs font-bold text-[#FF5E3A] hover:underline">
              Manage All <ArrowRight size={13} />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                  <th className="pb-2.5 pr-3">Ref</th>
                  <th className="pb-2.5 pr-3">Customer</th>
                  <th className="pb-2.5 pr-3">Total</th>
                  <th className="pb-2.5 pr-3">Status</th>
                  <th className="pb-2.5">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.recentOrders.map((ord) => {
                  const meta = ORDER_STATUS_META[ord.status] || ORDER_STATUS_META.pending;
                  return (
                    <tr key={ord.id} className="hover:bg-slate-50/60">
                      <td className="py-3 pr-3 font-mono text-xs font-bold text-[#17203A]">{ord.order_ref}</td>
                      <td className="py-3 pr-3 font-semibold text-slate-700">{ord.customer_name}</td>
                      <td className="py-3 pr-3 font-bold text-[#17203A]">{formatINR(ord.total)}</td>
                      <td className="py-3 pr-3">
                        <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-extrabold uppercase ${meta.badgeClass}`}>
                          {meta.label}
                        </span>
                      </td>
                      <td className="py-3 text-xs text-slate-400">{formatDate(ord.created_at)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Low Stock Alerts */}
        <div className="rounded-3xl border border-slate-200/70 bg-white p-5 shadow-xs xl:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-[#17203A]">
              <AlertTriangle size={18} className="text-amber-500" />
              Low-Stock Products
            </h2>
            <Link to="/admin/products" className="text-xs font-bold text-[#FF5E3A] hover:underline">
              Restock
            </Link>
          </div>
          {data.lowStockProducts.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500">All models are well-stocked!</p>
          ) : (
            <div className="space-y-2.5">
              {data.lowStockProducts.map((p) => (
                <div key={p.id} className="flex items-center gap-3 rounded-2xl border border-amber-100 bg-amber-50/40 p-2.5">
                  <img src={p.images[0]} alt={p.name} className="h-11 w-11 rounded-xl object-cover object-top" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-extrabold text-[#17203A]">{p.name}</p>
                    <p className="text-[11px] text-slate-500">{p.sku} • {formatINR(p.effective_price)}</p>
                  </div>
                  <span className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-extrabold ${p.stock === 0 ? 'bg-rose-100 text-rose-700' : 'bg-amber-200/70 text-amber-900'}`}>
                    {p.stock} left
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Quick shortcut footer */}
      <div className="flex flex-wrap items-center gap-3 text-xs font-bold text-slate-500">
        <Users size={14} />
        <span>{s.subscribers} newsletter subscribers</span>
        <span>•</span>
        <span>{s.totalCategories} active categories</span>
      </div>
    </div>
  );
};
