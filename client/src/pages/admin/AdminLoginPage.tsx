import React, { useState } from 'react';
import { Navigate, useNavigate, Link } from 'react-router-dom';
import { Lock, Mail, Loader2, ArrowLeft, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useStore } from '../../context/StoreContext';
import { setPageSEO } from '../../lib/seo';

export const AdminLoginPage: React.FC = () => {
  setPageSEO('Admin Login');
  const { user, login } = useAuth();
  const { settings, showToast } = useStore();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (user) return <Navigate to="/admin" replace />;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email.trim(), password);
      showToast('Welcome back to the VIVAAN Admin Dashboard!');
      navigate('/admin');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#17203A] via-[#1E293B] to-[#312E81] px-4 py-12">
      <div className="w-full max-w-md rounded-[2rem] bg-white p-8 shadow-2xl sm:p-10">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#FF5E3A] to-[#FF8A3D] font-display text-xl font-bold text-white shadow-md">
              V
            </div>
            <div>
              <p className="font-display text-xl font-bold leading-none text-[#17203A]">
                {settings.store_name}
              </p>
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Admin Portal
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-[#4F46E5]">
            <ShieldCheck size={12} />
            Secure
          </span>
        </div>

        <h1 className="mt-7 font-display text-2xl font-bold text-[#17203A]">
          Sign in to manage store
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Manage products, WhatsApp orders, banners, and store settings.
        </p>

        {error && (
          <div className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-bold text-rose-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-extrabold text-[#17203A]">
              Email Address
            </label>
            <div className="relative">
              <Mail size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@vivaan.in"
                className="w-full rounded-2xl border border-slate-200 py-3 pl-11 pr-4 text-sm focus:border-[#FF5E3A] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-extrabold text-[#17203A]">
              Password
            </label>
            <div className="relative">
              <Lock size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-2xl border border-slate-200 py-3 pl-11 pr-4 text-sm focus:border-[#FF5E3A] focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-[#FF5E3A] py-3.5 text-sm font-bold text-white shadow-lg shadow-[#FF5E3A]/25 transition hover:bg-[#E84824] disabled:opacity-60"
          >
            {submitting && <Loader2 size={16} className="animate-spin" />}
            Sign In
          </button>
        </form>

        <div className="mt-6 rounded-2xl border border-slate-100 bg-slate-50 p-3.5 text-[11px] leading-relaxed text-slate-500">
          <p className="font-bold text-slate-700">Initial seeded credentials (change after login):</p>
          <p>Admin: <code className="font-mono text-[#17203A]">admin@vivaan.in</code> / <code className="font-mono text-[#17203A]">VivaanAdmin@2026</code></p>
          <p>Staff: <code className="font-mono text-[#17203A]">staff@vivaan.in</code> / <code className="font-mono text-[#17203A]">VivaanStaff@2026</code></p>
        </div>

        <Link
          to="/"
          className="mt-6 inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-[#FF5E3A]"
        >
          <ArrowLeft size={14} />
          Back to Customer Storefront
        </Link>
      </div>
    </div>
  );
};
