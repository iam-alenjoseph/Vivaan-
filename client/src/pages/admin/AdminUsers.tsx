import React, { useEffect, useState } from 'react';
import { Plus, Shield, Loader2 } from 'lucide-react';
import { api } from '../../lib/api';
import type { User } from '../../types';
import { useStore } from '../../context/StoreContext';
import { setPageSEO } from '../../lib/seo';

export const AdminUsers: React.FC = () => {
  setPageSEO('Team & Roles — Admin');
  const { showToast } = useStore();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'admin' | 'staff'>('staff');

  const load = () => {
    setLoading(true);
    api<{ users: User[] }>('/api/admin/users', { auth: true })
      .then((res) => setUsers(res.users))
      .catch((err) => showToast(err.message, 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api<{ user: User }>('/api/admin/users', {
        method: 'POST',
        auth: true,
        body: JSON.stringify({ name, email, password, role }),
      });
      setUsers((prev) => [...prev, res.user]);
      setName(''); setEmail(''); setPassword('');
      showToast('Team account created!');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to create user', 'error');
    }
  };

  const toggleActive = async (id: number) => {
    try {
      const res = await api<{ is_active: boolean }>(`/api/admin/users/${id}/toggle`, {
        method: 'PATCH',
        auth: true,
      });
      setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, is_active: res.is_active } : u)));
      showToast('Account status updated.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Cannot update user', 'error');
    }
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-[#17203A]">Team &amp; Role Access</h1>
        <p className="text-sm text-slate-500">Add staff accounts to help manage products &amp; orders while protecting admin-only settings.</p>
      </div>

      <form onSubmit={handleCreate} className="grid grid-cols-1 gap-3 rounded-3xl border border-slate-200/70 bg-white p-5 shadow-xs sm:grid-cols-2 lg:grid-cols-5">
        <input required placeholder="Full Name" value={name} onChange={(e) => setName(e.target.value)} className="rounded-xl border border-slate-200 px-3 py-2 text-xs" />
        <input type="email" required placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} className="rounded-xl border border-slate-200 px-3 py-2 text-xs" />
        <input type="password" required minLength={8} placeholder="Password (8+ chars)" value={password} onChange={(e) => setPassword(e.target.value)} className="rounded-xl border border-slate-200 px-3 py-2 text-xs" />
        <select value={role} onChange={(e) => setRole(e.target.value as 'admin' | 'staff')} className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold">
          <option value="staff">Staff</option>
          <option value="admin">Admin</option>
        </select>
        <button type="submit" className="inline-flex items-center justify-center gap-1 rounded-xl bg-[#FF5E3A] px-4 py-2 text-xs font-bold text-white">
          <Plus size={14} /> Add User
        </button>
      </form>

      {loading ? (
        <div className="py-10 text-center"><Loader2 size={24} className="mx-auto animate-spin text-[#FF5E3A]" /></div>
      ) : (
        <div className="overflow-hidden rounded-3xl border border-slate-200/70 bg-white shadow-xs">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-100 bg-slate-50 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="px-4 py-3">
                    <p className="font-bold text-[#17203A]">{u.name}</p>
                    <p className="text-xs text-slate-500">{u.email}</p>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase ${u.role === 'admin' ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-100 text-slate-700'}`}>
                      <Shield size={11} /> {u.role}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${u.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                      {u.is_active ? 'Active' : 'Disabled'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button type="button" onClick={() => toggleActive(u.id)} className="rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-[#17203A] hover:text-white">
                      {u.is_active ? 'Disable' : 'Enable'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
