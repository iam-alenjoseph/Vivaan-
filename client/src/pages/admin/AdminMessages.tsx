import React, { useEffect, useState } from 'react';
import { Mail, Trash2, CheckCircle2, Copy, Loader2 } from 'lucide-react';
import { api } from '../../lib/api';
import type { ContactMessage, NewsletterSubscriber } from '../../types';
import { useStore } from '../../context/StoreContext';
import { formatDateTime } from '../../lib/format';
import { setPageSEO } from '../../lib/seo';

export const AdminMessages: React.FC = () => {
  setPageSEO('Messages & Subscribers — Admin');
  const { showToast } = useStore();
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [subscribers, setSubscribers] = useState<NewsletterSubscriber[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    api<{ messages: ContactMessage[]; subscribers: NewsletterSubscriber[] }>('/api/admin/messages', { auth: true })
      .then((res) => {
        setMessages(res.messages);
        setSubscribers(res.subscribers);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const markStatus = async (id: number, status: 'read' | 'replied') => {
    const res = await api<{ message: ContactMessage }>(`/api/admin/messages/${id}`, {
      method: 'PATCH',
      auth: true,
      body: JSON.stringify({ status }),
    });
    setMessages((prev) => prev.map((m) => (m.id === id ? res.message : m)));
    showToast(`Marked as ${status}`);
  };

  const removeMessage = async (id: number) => {
    await api(`/api/admin/messages/${id}`, { method: 'DELETE', auth: true });
    setMessages((prev) => prev.filter((m) => m.id !== id));
    showToast('Message removed.');
  };

  const copyEmails = async () => {
    const csv = subscribers.map((s) => s.email).join(', ');
    await navigator.clipboard.writeText(csv);
    showToast('Copied all subscriber emails!');
  };

  if (loading) {
    return <div className="flex h-64 items-center justify-center"><Loader2 size={24} className="animate-spin text-[#FF5E3A]" /></div>;
  }

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
      <div className="space-y-4 xl:col-span-8">
        <h1 className="font-display text-3xl font-bold text-[#17203A]">Contact Enquiries ({messages.length})</h1>
        {messages.length === 0 ? (
          <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
            No contact messages yet.
          </div>
        ) : (
          messages.map((m) => (
            <div key={m.id} className="rounded-3xl border border-slate-200/70 bg-white p-5 shadow-xs">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase ${m.status === 'new' ? 'bg-amber-100 text-amber-800' : m.status === 'replied' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>
                    {m.status}
                  </span>
                  <h3 className="mt-1.5 font-display text-lg font-bold text-[#17203A]">{m.subject}</h3>
                  <p className="text-xs text-slate-500">{m.name} • {m.email} {m.phone ? `• ${m.phone}` : ''} • {formatDateTime(m.created_at)}</p>
                </div>
                <div className="flex gap-1.5">
                  <button type="button" onClick={() => markStatus(m.id, 'replied')} className="inline-flex items-center gap-1 rounded-xl bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700 hover:bg-emerald-600 hover:text-white">
                    <CheckCircle2 size={13} /> Replied
                  </button>
                  <button type="button" onClick={() => removeMessage(m.id)} className="rounded-xl bg-rose-50 p-1.5 text-rose-500 hover:bg-rose-500 hover:text-white">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">{m.message}</p>
            </div>
          ))
        )}
      </div>

      <div className="space-y-4 xl:col-span-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl font-bold text-[#17203A]">Subscribers ({subscribers.length})</h2>
          {subscribers.length > 0 && (
            <button type="button" onClick={copyEmails} className="inline-flex items-center gap-1 rounded-full bg-[#17203A] px-3 py-1.5 text-[11px] font-bold text-white">
              <Copy size={12} /> Copy
            </button>
          )}
        </div>
        <div className="rounded-3xl border border-slate-200/70 bg-white p-4 shadow-xs">
          {subscribers.length === 0 ? (
            <p className="py-6 text-center text-xs text-slate-500">No newsletter signups yet.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {subscribers.map((s) => (
                <li key={s.id} className="flex items-center gap-2 py-2.5 text-xs">
                  <Mail size={14} className="text-[#FF5E3A]" />
                  <span className="truncate font-semibold text-[#17203A]">{s.email}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};
