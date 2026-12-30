import React from 'react';
import { Star } from 'lucide-react';

interface RatingStarsProps {
  rating: number;
  count?: number;
  size?: number;
}

export const RatingStars: React.FC<RatingStarsProps> = ({ rating, count, size = 14 }) => {
  const full = Math.round(rating);
  return (
    <div className="inline-flex items-center gap-1">
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((i) => (
          <Star
            key={i}
            size={size}
            className={
              i <= full
                ? 'fill-[#FFC93C] text-[#FFC93C]'
                : 'fill-slate-200 text-slate-200'
            }
          />
        ))}
      </div>
      {count !== undefined && (
        <span className="text-xs font-medium text-slate-500">
          {rating > 0 ? `${rating.toFixed(1)}` : 'New'} {count > 0 ? `(${count})` : ''}
        </span>
      )}
    </div>
  );
};
