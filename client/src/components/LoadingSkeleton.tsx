import React from 'react';

export const ProductGridSkeleton: React.FC<{ count?: number }> = ({ count = 8 }) => {
  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-6">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="animate-pulse overflow-hidden rounded-3xl border border-orange-100/80 bg-white p-3"
        >
          <div className="aspect-square rounded-2xl bg-slate-100" />
          <div className="mt-3 space-y-2 px-1 pb-2">
            <div className="h-3 w-1/3 rounded-full bg-slate-100" />
            <div className="h-4 w-4/5 rounded-full bg-slate-200" />
            <div className="h-4 w-1/2 rounded-full bg-slate-100" />
            <div className="mt-3 h-9 w-full rounded-full bg-slate-100" />
          </div>
        </div>
      ))}
    </div>
  );
};
