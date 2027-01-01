import React from 'react';
import { Flame } from 'lucide-react';

interface FlameRatingProps {
  risk: number;
  max?: number;
  showLabel?: boolean;
}

export const FlameRating: React.FC<FlameRatingProps> = ({ risk, max = 5, showLabel = true }) => {
  return (
    <span className="inline-flex items-center gap-1.5" aria-label={`Risk ${risk} out of ${max}`}>
      <span className="inline-flex items-center gap-0.5">
        {Array.from({ length: max }).map((_, idx) => {
          const filled = idx < risk;
          return (
            <Flame
              key={idx}
              className={`w-3.5 h-3.5 ${
                filled ? 'text-amber-400 fill-amber-400/90' : 'text-[#3A414E]'
              }`}
              strokeWidth={1.8}
            />
          );
        })}
      </span>
      {showLabel && (
        <span className="text-xs font-medium text-[#9CA3AF] tabular-nums">
          {risk}/{max}
        </span>
      )}
    </span>
  );
};
