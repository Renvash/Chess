import React from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { BoardTheme } from './ChessBoard';

interface PlaybackBarProps {
  ply: number;
  maxPly: number;
  isPlaying?: boolean;
  onStart: () => void;
  onPrev: () => void;
  onNext: () => void;
  onEnd: () => void;
  onTogglePlay?: () => void;
  onFlip: () => void;
  theme: BoardTheme;
  onToggleTheme: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
}

export const PlaybackBar: React.FC<PlaybackBarProps> = ({
  ply,
  maxPly,
  isPlaying = false,
  onStart,
  onPrev,
  onNext,
  onEnd,
  onTogglePlay,
  onFlip,
  theme,
  onToggleTheme,
  soundEnabled,
  onToggleSound,
}) => {
  const btnCls =
    'inline-flex items-center justify-center h-9 px-2.5 rounded-md text-[#D1D5DB] hover:text-white hover:bg-[#232832] disabled:opacity-35 disabled:hover:bg-transparent transition-colors cursor-pointer disabled:cursor-not-allowed';

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5">
      <div className="flex items-center gap-0.5 bg-[#161920] border border-[#262B34] rounded-lg p-1">
        <button
          type="button"
          onClick={onStart}
          disabled={ply <= 0}
          className={btnCls}
          title="First move"
          aria-label="Go to start"
        >
          <ChevronsLeft className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={onPrev}
          disabled={ply <= 0}
          className={btnCls}
          title="Previous move (Left Arrow)"
          aria-label="Previous move"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        {onTogglePlay && (
          <button
            type="button"
            onClick={onTogglePlay}
            className="inline-flex items-center justify-center h-9 px-3 rounded-md bg-emerald-600/20 text-emerald-300 hover:bg-emerald-600/30 transition-colors cursor-pointer"
            title={isPlaying ? 'Pause autoplay' : 'Play moves'}
            aria-label={isPlaying ? 'Pause autoplay' : 'Start autoplay'}
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          </button>
        )}
        <button
          type="button"
          onClick={onNext}
          disabled={ply >= maxPly}
          className={btnCls}
          title="Next move (Right Arrow)"
          aria-label="Next move"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={onEnd}
          disabled={ply >= maxPly}
          className={btnCls}
          title="Last move"
          aria-label="Go to end"
        >
          <ChevronsRight className="w-4 h-4" />
        </button>
      </div>

      <div className="flex items-center gap-1 bg-[#161920] border border-[#262B34] rounded-lg p-1">
        <button
          type="button"
          onClick={onFlip}
          className={btnCls}
          title="Flip board"
          aria-label="Flip board"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={onToggleTheme}
          className="inline-flex items-center gap-1.5 h-9 px-2.5 rounded-md text-xs font-medium text-[#D1D5DB] hover:text-white hover:bg-[#232832] transition-colors cursor-pointer whitespace-nowrap"
          title="Switch board colors"
          aria-label="Switch board theme"
        >
          <span
            className="w-3.5 h-3.5 rounded-sm border border-black/30 inline-block"
            style={{ backgroundColor: theme === 'green' ? '#739552' : '#B58863' }}
          />
          {theme === 'green' ? 'Green' : 'Brown'}
        </button>
        <button
          type="button"
          onClick={onToggleSound}
          className={btnCls}
          title={soundEnabled ? 'Mute sounds' : 'Enable move sounds'}
          aria-label={soundEnabled ? 'Mute sounds' : 'Enable sounds'}
        >
          {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
        </button>
      </div>
    </div>
  );
};
