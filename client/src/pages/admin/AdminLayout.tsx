import React, { useState } from 'react';
import { NavLink, Outlet, Navigate, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  FolderTree,
  Image,
  Settings,
  Mail,
  Users,
  LogOut,
  ExternalLink,
  Menu,
  X,
  Loader2,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useStore } from '../../context/StoreContext';

export const AdminLayout: React.FC = () => {
  const { user, loading, logout } = useAuth();
  const { settings } = useStore();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <Loader2 size={32} className="animate-spin text-[#FF5E3A]" />
      </div>
    );
  }

  if (!user) return <Navigate to="/admin/login" replace />;

  const navItems = [
    { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
    { to: '/admin/products', label: 'Products', icon: Package },
    { to: '/admin/orders', label: 'Orders', icon: ShoppingCart },
    { to: '/admin/categories', label: 'Categories', icon: FolderTree },
    { to: '/admin/homepage', label: 'Homepage & Banners', icon: Image },
    { to: '/admin/messages', label: 'Messages & Leads', icon: Mail },
    { to: '/admin/settings', label: 'Store Settings', icon: Settings },
    ...(user.role === 'admin'
      ? [{ to: '/admin/users', label: 'Team & Roles', icon: Users }]
      : []),
  ];

  const SidebarContent = (
    <div className="flex h-full flex-col bg-[#17203A] text-slate-200">
      <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
        <Link to="/admin" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#FF5E3A] to-[#FF8A3D] font-display text-lg font-bold text-white">
            V
          </div>
          <div>
            <p className="font-display text-lg font-bold leading-none text-white">
              {settings.store_name}
            </p>
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Admin Panel
            </p>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="rounded-lg p-1 text-slate-400 lg:hidden"
        >
          <X size={20} />
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-bold transition ${
                  isActive
                    ? 'bg-[#FF5E3A] text-white shadow-md shadow-[#FF5E3A]/30'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <Icon size={18} />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-4">
        <div className="mb-3 flex items-center justify-between rounded-xl bg-white/5 px-3 py-2">
          <div className="min-w-0">
            <p className="truncate text-xs font-bold text-white">{user.name}</p>
            <p className="truncate text-[10px] text-slate-400">{user.email}</p>
          </div>
          <span className="ml-2 rounded-full bg-[#FFC93C] px-2 py-0.5 text-[9px] font-extrabold uppercase text-[#17203A]">
            {user.role}
          </span>
        </div>
        <div className="flex gap-2">
          <Link
            to="/"
            target="_blank"
            className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-white/10 py-2 text-xs font-bold text-white transition hover:bg-white/20"
          >
            <ExternalLink size={13} />
            Store
          </Link>
          <button
            type="button"
            onClick={logout}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-rose-500/20 py-2 text-xs font-bold text-rose-200 transition hover:bg-rose-500 hover:text-white"
          >
            <LogOut size={13} />
            Logout
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F6F7FB]">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">{SidebarContent}</aside>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/50" onClick={() => setSidebarOpen(false)} />
          <div className="relative z-10 h-full w-64 shadow-2xl">{SidebarContent}</div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200/80 bg-white/95 px-4 backdrop-blur sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-xl border border-slate-200 p-2 text-slate-600 lg:hidden"
            >
              <Menu size={18} />
            </button>
            <p className="hidden text-sm font-bold text-slate-700 sm:block">
              WhatsApp Orders: <span className="text-emerald-600">+{settings.whatsapp_number}</span>
            </p>
            <p className="text-xs font-bold text-slate-700 sm:hidden">
              {settings.store_name} Admin
            </p>
          </div>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-1.5 text-xs font-bold text-[#17203A] hover:border-[#FF5E3A] hover:text-[#FF5E3A]"
          >
            View Live Site
            <ExternalLink size={12} />
          </Link>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
