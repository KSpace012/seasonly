import { Star } from 'lucide-react';

interface RatingStarsProps {
  rating: number;
  count?: number;
  showValue?: boolean;
  size?: 'sm' | 'md';
}

export function RatingStars({
  rating,
  count,
  showValue = false,
  size = 'sm',
}: RatingStarsProps) {
  const iconClass = size === 'sm' ? 'h-3.5 w-3.5' : 'h-4 w-4';
  const rounded = Math.round(rating);

  return (
    <div className="inline-flex items-center gap-1.5">
      <div className="flex items-center gap-0.5" aria-label={`Rated ${rating.toFixed(1)} out of 5`}>
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`${iconClass} ${
              star <= rounded
                ? 'fill-[#171717] text-[#171717]'
                : 'fill-transparent text-[#C7C4BC]'
            }`}
          />
        ))}
      </div>
      {showValue && (
        <span className="text-xs font-medium text-[#171717]">{rating.toFixed(1)}</span>
      )}
      {typeof count === 'number' && (
        <span className="text-xs text-[#6E6C67]">({count})</span>
      )}
    </div>
  );
}
