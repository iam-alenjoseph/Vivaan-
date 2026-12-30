import React from 'react';
import { Link } from 'react-router-dom';
import type { LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  actionTo?: string;
  onAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon: Icon,
  title,
  description,
  actionLabel,
  actionTo,
  onAction,
}) => {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-orange-200 bg-white/80 px-6 py-16 text-center">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-3xl bg-orange-50 text-[#FF5E3A]">
        <Icon size={30} />
      </div>
      <h3 className="font-display text-2xl font-bold text-[#17203A]">{title}</h3>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-600">{description}</p>
      {actionLabel && actionTo && (
        <Link
          to={actionTo}
          className="mt-6 inline-flex items-center justify-center rounded-full bg-[#FF5E3A] px-6 py-3 text-sm font-bold text-white shadow-md shadow-[#FF5E3A]/25 transition hover:-translate-y-0.5 hover:bg-[#E84824]"
        >
          {actionLabel}
        </Link>
      )}
      {actionLabel && !actionTo && onAction && (
        <button
          onClick={onAction}
          className="mt-6 inline-flex items-center justify-center rounded-full bg-[#FF5E3A] px-6 py-3 text-sm font-bold text-white shadow-md shadow-[#FF5E3A]/25 transition hover:-translate-y-0.5 hover:bg-[#E84824]"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
};
