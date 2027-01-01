import React, { useMemo, useState } from 'react';
import { ArrowRight, Lock } from 'lucide-react';
import type { OpeningData } from '../types/opening';
import { ChessBoard, type BoardTheme } from './ChessBoard';
import { FlameRating } from './FlameRating';

interface LibraryViewProps {
  openings: OpeningData[];
  boardTheme: BoardTheme;
  masteryByOpening: Record<string, number>;
  onSelectOpening: (openingId: string) => void;
  onStartPractice: (openingId: string) => void;
}

export const LibraryView: React.FC<LibraryViewProps> = ({
  openings,
  boardTheme,
  masteryByOpening,
  onSelectOpening,
  onStartPractice,
}) => {
  const [sideFilter, setSideFilter] = useState<'all' | 'white' | 'black'>('all');
  const [aggressionFilter, setAggressionFilter] = useState<'all' | 'Balanced' | 'Aggressive' | 'Razor-Sharp'>('all');

  const filtered = useMemo(() => {
    return openings.filter((op) => {
      if (sideFilter !== 'all' && op.side !== sideFilter) return false;
      if (aggressionFilter !== 'all' && op.aggression !== aggressionFilter) return false;
      return true;
    });
  }, [openings, sideFilter, aggressionFilter]);

  const featured = openings.find((o) => o.unlocked);
  const featuredMastery = featured ? masteryByOpening[featured.id] ?? 0 : 0;

  return (
    <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-10">
      {/* Focused Hero */}
      {featured && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center border-b border-[#222730] pb-10">
          <div className="lg:col-span-7 space-y-5">
            <p className="text-xs font-medium text-emerald-400 tracking-wide">
              Idea-first opening repertoire
            </p>
            <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-white leading-[1.08] [text-wrap:balance]">
              Stop memorizing moves. Learn the plan.
            </h1>
            <p className="text-base text-[#A3AAB8] max-w-[54ch] leading-relaxed">
              Opening Arsenal breaks down sharp, grandmaster openings in plain English — the big
              idea, the race, the traps, and quick drills that teach you to adapt.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onSelectOpening(featured.id)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                Open Najdorf Lesson
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onStartPractice(featured.id)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#1A1E25] hover:bg-[#242934] border border-[#2C3340] text-[#E5E7EB] text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
              >
                Jump to Practice
              </button>
            </div>
            <div className="pt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#8D95A5]">
              <span>Active opening: {featured.name}</span>
              <span aria-hidden="true">·</span>
              <span>Black vs 1.e4</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">Mastery {featuredMastery}%</span>
            </div>
          </div>

          <div className="lg:col-span-5 flex justify-center lg:justify-end">
            <div className="w-full max-w-[340px]">
              <ChessBoard
                fen={featured.previewFen}
                orientation="black"
                theme={boardTheme}
                lastMove={{ from: 'a7', to: 'a6' }}
                arrows={[{ from: 'a6', to: 'b5', color: 'green' }]}
                ariaLabel="Sicilian Najdorf preview position after 5...a6"
              />
              <p className="mt-2.5 text-center text-xs text-[#8D95A5]">
                After 5...a6 — stopping Nb5 and Bb5 while preparing ...b5
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Filter Bar & Opening Grid */}
      <section className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              Opening Library
            </h2>
            <p className="text-sm text-[#8D95A5] mt-1">
              One opening unlocked now. More aggressive weapons are queued up.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Color filter */}
            <div
              className="flex items-center gap-1 p-1 bg-[#14171D] border border-[#242934] rounded-lg"
              role="group"
              aria-label="Filter by colour"
            >
              {(
                [
                  { id: 'all', label: 'All Colours' },
                  { id: 'black', label: 'Black' },
                  { id: 'white', label: 'White' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSideFilter(item.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    sideFilter === item.id
                      ? 'bg-[#262C37] text-white'
                      : 'text-[#9CA3AF] hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {/* Aggression filter */}
            <div
              className="flex items-center gap-1 p-1 bg-[#14171D] border border-[#242934] rounded-lg"
              role="group"
              aria-label="Filter by aggression level"
            >
              {(['all', 'Balanced', 'Aggressive', 'Razor-Sharp'] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setAggressionFilter(lvl)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    aggressionFilter === lvl
                      ? 'bg-[#262C37] text-white'
                      : 'text-[#9CA3AF] hover:text-white'
                  }`}
                >
                  {lvl === 'all' ? 'All Levels' : lvl}
                </button>
              ))}
            </div>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="bg-[#14171D] border border-[#242934] rounded-xl p-10 text-center space-y-2">
            <p className="text-sm font-medium text-[#E5E7EB]">No openings match those filters.</p>
            <button
              type="button"
              onClick={() => {
                setSideFilter('all');
                setAggressionFilter('all');
              }}
              className="text-xs text-emerald-400 hover:text-emerald-300 underline cursor-pointer"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((op) => {
              const mastery = masteryByOpening[op.id] ?? 0;
              return (
                <div
                  key={op.id}
                  onClick={() => op.unlocked && onSelectOpening(op.id)}
                  onKeyDown={(e) => {
                    if (op.unlocked && (e.key === 'Enter' || e.key === ' ')) {
                      e.preventDefault();
                      onSelectOpening(op.id);
                    }
                  }}
                  role={op.unlocked ? 'button' : 'article'}
                  tabIndex={op.unlocked ? 0 : -1}
                  className={`group flex flex-col bg-[#14171D] border rounded-xl overflow-hidden transition-colors ${
                    op.unlocked
                      ? 'border-[#2D3542] hover:border-emerald-500/60 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500'
                      : 'border-[#20242D] opacity-75'
                  }`}
                >
                  <div className="p-4 pb-0 flex items-start gap-4">
                    <div className="w-[104px] shrink-0">
                      <ChessBoard
                        fen={op.previewFen}
                        orientation={op.side}
                        theme={boardTheme}
                        mini
                        ariaLabel={`${op.name} mini preview`}
                      />
                    </div>
                    <div className="flex-1 min-w-0 pt-0.5 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs text-[#8D95A5] font-mono">{op.eco}</span>
                        {!op.unlocked && (
                          <span className="inline-flex items-center gap-1 text-[11px] text-[#8D95A5]">
                            <Lock className="w-3 h-3" />
                            Coming soon
                          </span>
                        )}
                      </div>
                      <h3 className="text-base font-bold text-white leading-snug group-hover:text-emerald-300 transition-colors">
                        {op.name}
                      </h3>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#9CA3AF]">
                        <span className="capitalize">Play {op.side}</span>
                        <span aria-hidden="true">·</span>
                        <span>{op.aggression}</span>
                      </div>
                      <FlameRating risk={op.risk} />
                    </div>
                  </div>

                  <div className="p-4 mt-auto space-y-3">
                    <p className="text-xs text-[#9CA3AF] leading-relaxed line-clamp-2">
                      {op.tagline}
                    </p>
                    {op.unlocked ? (
                      <div className="space-y-1.5 pt-1 border-t border-[#222730]">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-[#9CA3AF]">Mastery</span>
                          <span className="font-mono text-emerald-400 tabular-nums">{mastery}%</span>
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-[#222730] overflow-hidden">
                          <div
                            className="h-full bg-emerald-500 transition-all duration-300"
                            style={{ width: `${Math.min(100, mastery)}%` }}
                          />
                        </div>
                      </div>
                    ) : (
                      <div className="pt-2 border-t border-[#1E222A] text-xs text-[#6B7280]">
                        Unlocking in a future update
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
