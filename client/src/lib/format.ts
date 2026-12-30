export function formatINR(amount: number): string {
  return `₹${Number(amount || 0).toLocaleString('en-IN', {
    maximumFractionDigits: 0,
  })}`;
}

export function formatPhoneDisplay(raw: string): string {
  const digits = String(raw || '').replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    return `+91 ${digits.slice(2, 7)} ${digits.slice(7)}`;
  }
  return raw.startsWith('+') ? raw : `+${digits}`;
}

export function cleanWhatsAppDigits(raw: string): string {
  return String(raw || '918590455472').replace(/\D/g, '');
}

export function buildWhatsAppChatUrl(phone: string, text?: string): string {
  const clean = cleanWhatsAppDigits(phone);
  if (!text) return `https://wa.me/${clean}`;
  return `https://wa.me/${clean}?text=${encodeURIComponent(text)}`;
}

export function formatDate(dateStr: string): string {
  if (!dateStr) return '';
  const d = new Date(dateStr.includes('T') ? dateStr : `${dateStr.replace(' ', 'T')}Z`);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateTime(dateStr: string): string {
  if (!dateStr) return '';
  const d = new Date(dateStr.includes('T') ? dateStr : `${dateStr.replace(' ', 'T')}Z`);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function colorNameToHex(color: string): string {
  const c = color.toLowerCase();
  if (c.includes('orange')) return '#F97316';
  if (c.includes('red')) return '#EF4444';
  if (c.includes('pink')) return '#EC4899';
  if (c.includes('yellow') || c.includes('gold')) return '#EAB308';
  if (c.includes('mat green') || c.includes('olive')) return '#556B2F';
  if (c.includes('green') || c.includes('f-green')) return '#22C55E';
  if (c.includes('cyan') || c.includes('c-blue')) return '#06B6D4';
  if (c.includes('mat blue')) return '#2563EB';
  if (c.includes('blue') || c.includes('teal')) return '#3B82F6';
  if (c.includes('grey') || c.includes('ash')) return '#64748B';
  if (c.includes('desert')) return '#D6B88D';
  if (c.includes('black')) return '#1E293B';
  if (c.includes('honey') || c.includes('brown')) return '#B45309';
  if (c.includes('blush')) return '#F9A8D4';
  if (c.includes('coral')) return '#FF5E3A';
  return '#CBD5E1';
}

export const ORDER_STATUS_META: Record<
  string,
  { label: string; badgeClass: string }
> = {
  pending: {
    label: 'Pending',
    badgeClass: 'bg-amber-100 text-amber-800 border-amber-200',
  },
  confirmed: {
    label: 'Confirmed',
    badgeClass: 'bg-sky-100 text-sky-800 border-sky-200',
  },
  processing: {
    label: 'Processing',
    badgeClass: 'bg-indigo-100 text-indigo-800 border-indigo-200',
  },
  shipped: {
    label: 'Shipped',
    badgeClass: 'bg-purple-100 text-purple-800 border-purple-200',
  },
  delivered: {
    label: 'Delivered',
    badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  },
  cancelled: {
    label: 'Cancelled',
    badgeClass: 'bg-rose-100 text-rose-800 border-rose-200',
  },
};
