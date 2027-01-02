import React, { useEffect, useMemo, useState } from 'react';
import { Chess } from 'chess.js';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  Lightbulb,
  RotateCcw,
  Upload,
} from 'lucide-react';
import type { BoardArrow, OpeningData, PlayerSide } from '../types/opening';
import { ChessBoard, type BoardTheme } from './ChessBoard';
import { PlaybackBar } from './PlaybackBar';
import { FlameRating } from './FlameRating';
import { buildReplayFrames, formatPlyMoveLabel, triggerMoveSound } from '../lib/chessHelpers';
import { playChessSound } from '../lib/sounds';

interface CommonBoardProps {
  opening: OpeningData;
  boardTheme: BoardTheme;
  onToggleTheme: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onMarkProgress: (key: string) => void;
}

/* -------------------------------------------------------------------------- */
/* 1. The Big Idea                                                            */
/* -------------------------------------------------------------------------- */
export const BigIdeaTab: React.FC<{
  opening: OpeningData;
  boardTheme: BoardTheme;
  onMarkProgress: (key: string) => void;
  onGoMainLine: () => void;
}> = ({ opening, boardTheme, onMarkProgress, onGoMainLine }) => {
  const idea = opening.bigIdea;
  useEffect(() => {
    onMarkProgress('tab-big-idea');
  }, [onMarkProgress]);

  if (!idea) return null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-7 space-y-6">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#9CA3AF]">
            <span>{opening.eco}</span>
            <span aria-hidden="true">·</span>
            <span>Black vs 1.e4</span>
            <span aria-hidden="true">·</span>
            <FlameRating risk={opening.risk} />
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Here&apos;s the big idea behind the Najdorf
          </h2>
        </div>

        <div className="space-y-3.5 text-[15px] text-[#D1D5DB] leading-relaxed">
          {idea.paragraphs.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>

        <div className="bg-[#14171D] border border-[#242934] rounded-xl p-5 space-y-2">
          <p className="text-xs font-semibold text-emerald-400">Think of it like this</p>
          <p className="text-sm text-[#E5E7EB] leading-relaxed">{idea.analogy}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-[#14171D] border border-[#242934] rounded-xl p-4 space-y-1.5">
            <p className="text-xs font-semibold text-emerald-400">What you get in return</p>
            <p className="text-sm text-[#CBD5E1] leading-relaxed">{idea.reward}</p>
          </div>
          <div className="bg-[#14171D] border border-[#242934] rounded-xl p-4 space-y-1.5">
            <p className="text-xs font-semibold text-amber-400">What it costs</p>
            <p className="text-sm text-[#CBD5E1] leading-relaxed">{idea.cost}</p>
          </div>
        </div>

        <div className="pt-2 border-t border-[#222730] space-y-2">
          <p className="text-xs text-[#8D95A5]">Famous Najdorf champions</p>
          <p className="text-sm text-[#E5E7EB]">{idea.famousPlayers.join('  ·  ')}</p>
        </div>

        <div className="pt-1">
          <button
            type="button"
            onClick={onGoMainLine}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            Walk Through the Main Line
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="lg:col-span-5 space-y-3">
        <ChessBoard
          fen={opening.previewFen}
          orientation={opening.side}
          theme={boardTheme}
          lastMove={{ from: 'a7', to: 'a6' }}
          arrows={[
            { from: 'a6', to: 'b5', color: 'green' },
            { from: 'b7', to: 'b5', color: 'blue' },
          ]}
          highlights={[{ square: 'b5', color: 'green', label: 'Blocked' }]}
          ariaLabel="Najdorf Sicilian after 5...a6"
        />
        <p className="text-xs text-[#8D95A5] leading-relaxed">
          Move 5: <span className="font-mono text-[#E5E7EB]">...a6</span> takes away b5 from White&apos;s knight and bishop, and gets <span className="font-mono text-[#E5E7EB]">...b5</span> ready to roll.
        </p>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 2. Main Line Walkthrough                                                   */
/* -------------------------------------------------------------------------- */
export const MainLineTab: React.FC<CommonBoardProps> = ({
  opening,
  boardTheme,
  onToggleTheme,
  soundEnabled,
  onToggleSound,
  onMarkProgress,
}) => {
  const mainLine = opening.mainLine;
  const [ply, setPly] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [orientation, setOrientation] = useState<PlayerSide>(opening.side);
  const [showRaceArrows, setShowRaceArrows] = useState(true);

  const frames = useMemo(
    () => (mainLine ? buildReplayFrames(mainLine.moves.map((m) => m.san)) : []),
    [mainLine]
  );

  const maxPly = Math.max(0, frames.length - 1);
  const currentFrame = frames[ply] ?? frames[0];
  const currentMove = ply > 0 && mainLine ? mainLine.moves[ply - 1] : null;

  useEffect(() => {
    if (ply >= maxPly && maxPly > 0) {
      onMarkProgress('tab-main-line');
    }
  }, [ply, maxPly, onMarkProgress]);

  useEffect(() => {
    if (!isPlaying) return;
    if (ply >= maxPly) {
      setIsPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      const nextPly = ply + 1;
      setPly(nextPly);
      triggerMoveSound(frames[nextPly], soundEnabled);
    }, 1500);
    return () => window.clearTimeout(timer);
  }, [isPlaying, ply, maxPly, frames, soundEnabled]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        setIsPlaying(false);
        setPly((p) => {
          const next = Math.min(maxPly, p + 1);
          if (next !== p) triggerMoveSound(frames[next], soundEnabled);
          return next;
        });
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setIsPlaying(false);
        setPly((p) => {
          const next = Math.max(0, p - 1);
          if (next !== p) triggerMoveSound(frames[next], soundEnabled);
          return next;
        });
      } else if (e.key === ' ') {
        e.preventDefault();
        setIsPlaying((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [maxPly, frames, soundEnabled]);

  if (!mainLine || !currentFrame) return null;

  const goTo = (target: number) => {
    setIsPlaying(false);
    const clamped = Math.max(0, Math.min(maxPly, target));
    setPly(clamped);
    if (clamped > 0 && clamped !== ply) {
      triggerMoveSound(frames[clamped], soundEnabled);
    }
  };

  // Show race arrows automatically when toggled on during race phase or move 28
  const raceOverlayArrows: BoardArrow[] =
    showRaceArrows && ply >= 19
      ? [
          { from: 'g4', to: 'g5', color: 'red' },
          { from: 'f3', to: 'f5', color: 'red' },
          { from: 'b5', to: 'b4', color: 'green' },
          { from: 'a6', to: 'a4', color: 'green' },
        ]
      : [];

  const activeArrows = currentMove?.arrows?.length
    ? currentMove.arrows
    : raceOverlayArrows;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-6">
        <ChessBoard
          fen={currentFrame.fen}
          orientation={orientation}
          theme={boardTheme}
          lastMove={currentFrame.lastMove}
          arrows={activeArrows}
          highlights={currentMove?.highlights ?? []}
          ariaLabel={`Main line board at ${formatPlyMoveLabel(ply, currentFrame.san)}`}
        />
        <PlaybackBar
          ply={ply}
          maxPly={maxPly}
          isPlaying={isPlaying}
          onStart={() => goTo(0)}
          onPrev={() => goTo(ply - 1)}
          onNext={() => goTo(ply + 1)}
          onEnd={() => goTo(maxPly)}
          onTogglePlay={() => {
            if (ply >= maxPly) {
              setPly(0);
              setIsPlaying(true);
            } else {
              setIsPlaying((p) => !p);
            }
          }}
          onFlip={() => setOrientation((o) => (o === 'white' ? 'black' : 'white'))}
          theme={boardTheme}
          onToggleTheme={onToggleTheme}
          soundEnabled={soundEnabled}
          onToggleSound={onToggleSound}
        />
        <p className="mt-2 text-xs text-[#6B7280]">
          Tip: use Left / Right arrow keys to step, or Space to autoplay.
        </p>
      </div>

      <div className="lg:col-span-6 space-y-5">
        <div className="space-y-1">
          <h2 className="text-xl font-bold text-white">{mainLine.title}</h2>
          <p className="text-sm text-[#9CA3AF]">{mainLine.subtitle}</p>
        </div>

        {/* Phase quick jumps */}
        <div className="flex flex-wrap gap-1.5">
          {mainLine.phases.map((phase) => {
            const active = ply >= phase.startPly && ply <= phase.endPly;
            return (
              <button
                key={phase.id}
                type="button"
                onClick={() => goTo(phase.startPly)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-emerald-600/20 text-emerald-300 border border-emerald-500/40'
                    : 'bg-[#161920] text-[#9CA3AF] border border-[#242934] hover:text-white'
                }`}
              >
                {phase.label}
              </button>
            );
          })}
        </div>

        {/* Current Move Commentary Card */}
        <div className="bg-[#14171D] border border-[#262C37] rounded-xl p-5 min-h-[124px] flex flex-col justify-center gap-2">
          <div className="flex items-center justify-between gap-3">
            <span className="font-mono text-lg font-semibold text-white tabular-nums">
              {formatPlyMoveLabel(ply, currentFrame.san)}
            </span>
            {currentMove?.ideaTag && (
              <span className="text-xs font-medium text-emerald-400">{currentMove.ideaTag}</span>
            )}
          </div>
          <p className="text-[15px] text-[#D1D5DB] leading-relaxed">
            {currentMove
              ? currentMove.comment
              : 'Press Next (or the Right arrow key) to step through the Najdorf English Attack. Every move has a short "why" — no filler.'}
          </p>
        </div>

        {/* Race Concept Callout */}
        <div className="bg-[#14171D] border border-[#242934] rounded-xl p-4 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-amber-400">Key Concept: The Race</span>
            <button
              type="button"
              onClick={() => setShowRaceArrows((s) => !s)}
              className="text-xs text-[#9CA3AF] hover:text-white underline cursor-pointer"
            >
              {showRaceArrows ? 'Hide race arrows' : 'Show race arrows'}
            </button>
          </div>
          <p className="text-xs text-[#CBD5E1] leading-relaxed">{mainLine.raceNote}</p>
          <div className="flex flex-wrap items-center gap-4 text-[11px] text-[#9CA3AF] pt-0.5">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-1 rounded-full bg-red-500 inline-block" />
              White&apos;s kingside attack
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-1 rounded-full bg-emerald-500 inline-block" />
              Black&apos;s queenside storm
            </span>
          </div>
        </div>

        {/* Compact Move List */}
        <div className="bg-[#14171D] border border-[#242934] rounded-xl p-3 max-h-[220px] overflow-y-auto">
          <div className="grid grid-cols-[36px_1fr_1fr] gap-y-1 text-xs font-mono tabular-nums">
            {Array.from({ length: Math.ceil(mainLine.moves.length / 2) }).map((_, idx) => {
              const wPly = idx * 2 + 1;
              const bPly = idx * 2 + 2;
              const wMove = mainLine.moves[wPly - 1];
              const bMove = mainLine.moves[bPly - 1];
              return (
                <React.Fragment key={idx}>
                  <span className="text-[#6B7280] py-1 px-1">{idx + 1}.</span>
                  <button
                    type="button"
                    onClick={() => goTo(wPly)}
                    className={`text-left px-2 py-1 rounded transition-colors cursor-pointer ${
                      ply === wPly
                        ? 'bg-emerald-600/25 text-emerald-200 font-semibold'
                        : 'text-[#D1D5DB] hover:bg-[#1E232C]'
                    }`}
                  >
                    {wMove.san}
                  </button>
                  {bMove ? (
                    <button
                      type="button"
                      onClick={() => goTo(bPly)}
                      className={`text-left px-2 py-1 rounded transition-colors cursor-pointer ${
                        ply === bPly
                          ? 'bg-emerald-600/25 text-emerald-200 font-semibold'
                          : 'text-[#D1D5DB] hover:bg-[#1E232C]'
                      }`}
                    >
                      {bMove.san}
                    </button>
                  ) : (
                    <span />
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 3. The Plan                                                                */
/* -------------------------------------------------------------------------- */
export const PlanTab: React.FC<{
  opening: OpeningData;
  boardTheme: BoardTheme;
  onMarkProgress: (key: string) => void;
}> = ({ opening, boardTheme, onMarkProgress }) => {
  const plan = opening.plan;
  const [selectedBreak, setSelectedBreak] = useState<number | null>(null);

  useEffect(() => {
    onMarkProgress('tab-plan');
  }, [onMarkProgress]);

  if (!plan) return null;

  const displayedArrows =
    selectedBreak !== null && plan.pawnBreaks[selectedBreak]
      ? plan.pawnBreaks[selectedBreak].arrows
      : plan.arrows;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-5 space-y-3">
        <ChessBoard
          fen={plan.structureFen}
          orientation={opening.side}
          theme={boardTheme}
          arrows={displayedArrows}
          highlights={plan.highlights}
          ariaLabel="Najdorf pawn structure and attack arrows"
        />
        <p className="text-xs text-[#8D95A5]">
          {selectedBreak !== null
            ? `Showing arrow for: ${plan.pawnBreaks[selectedBreak].move}`
            : 'Click any pawn break on the right to highlight it on the board.'}
        </p>
      </div>

      <div className="lg:col-span-7 space-y-6">
        <div className="space-y-2">
          <h2 className="text-2xl font-bold text-white">{plan.pawnStructureTitle}</h2>
          <p className="text-sm text-[#CBD5E1] leading-relaxed">{plan.summary}</p>
        </div>

        {/* Pawn Breaks */}
        <div className="space-y-2.5">
          <h3 className="text-sm font-semibold text-white">Pawn breaks to look for</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {plan.pawnBreaks.map((brk, idx) => {
              const active = selectedBreak === idx;
              return (
                <button
                  key={brk.move}
                  type="button"
                  onClick={() => setSelectedBreak(active ? null : idx)}
                  className={`text-left p-3.5 rounded-xl border transition-colors cursor-pointer space-y-1.5 ${
                    active
                      ? 'bg-[#1A2120] border-emerald-500/60'
                      : 'bg-[#14171D] border-[#242934] hover:border-[#3A4252]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-sm font-semibold text-white">{brk.move}</span>
                    <span
                      className={`text-[11px] font-medium ${
                        brk.side === 'black' ? 'text-emerald-400' : 'text-red-400'
                      }`}
                    >
                      {brk.side === 'black' ? 'Black' : 'White'}
                    </span>
                  </div>
                  <p className="text-xs text-[#9CA3AF] leading-relaxed">{brk.goal}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Piece Placement */}
        <div className="space-y-2.5">
          <h3 className="text-sm font-semibold text-white">Where your pieces go</h3>
          <div className="divide-y divide-[#222730] bg-[#14171D] border border-[#242934] rounded-xl">
            {plan.piecePlacement.map((item) => (
              <div key={item.piece} className="p-3.5 flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4">
                <div className="sm:w-44 shrink-0">
                  <p className="text-sm font-medium text-white">{item.piece}</p>
                  <p className="text-xs font-mono text-emerald-400">{item.square}</p>
                </div>
                <p className="text-xs text-[#9CA3AF] leading-relaxed">{item.reason}</p>
              </div>
            ))}
          </div>
        </div>

        {/* What Each Side Wants */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-[#14171D] border border-[#242934] rounded-xl p-4 space-y-2.5">
            <h3 className="text-sm font-semibold text-emerald-400">What Black wants</h3>
            <ul className="space-y-1.5 text-xs text-[#CBD5E1] leading-relaxed">
              {plan.blackWants.map((item, i) => (
                <li key={i} className="flex gap-2">
                  <span className="text-emerald-500">•</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="bg-[#14171D] border border-[#242934] rounded-xl p-4 space-y-2.5">
            <h3 className="text-sm font-semibold text-amber-400">What White wants</h3>
            <ul className="space-y-1.5 text-xs text-[#CBD5E1] leading-relaxed">
              {plan.whiteWants.map((item, i) => (
                <li key={i} className="flex gap-2">
                  <span className="text-amber-500">•</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 4. If They Play This, You Play That                                        */
/* -------------------------------------------------------------------------- */
export const BranchesTab: React.FC<CommonBoardProps> = ({
  opening,
  boardTheme,
  onToggleTheme,
  soundEnabled,
  onToggleSound,
  onMarkProgress,
}) => {
  const branches = opening.branches ?? [];
  const baseMoves = opening.branchBaseMoves ?? [];
  const [activeId, setActiveId] = useState<string>(branches[0]?.id ?? '');
  const [step, setStep] = useState<number>(0); // 0 = base position, 1 = after opponent move, 2+ = replies
  const [orientation, setOrientation] = useState<PlayerSide>(opening.side);
  const [visitedIds, setVisitedIds] = useState<Set<string>>(new Set());

  const activeBranch = branches.find((b) => b.id === activeId) ?? branches[0];

  const frames = useMemo(() => {
    if (!activeBranch) return [];
    return buildReplayFrames([...baseMoves, activeBranch.opponentMove, ...activeBranch.replyMoves]);
  }, [baseMoves, activeBranch]);

  const basePly = baseMoves.length;
  const maxStep = activeBranch ? 1 + activeBranch.replyMoves.length : 0;
  const activeFrame = frames[basePly + step] ?? frames[basePly] ?? frames[0];

  const selectBranch = (id: string) => {
    setActiveId(id);
    setStep(1); // Animate White's 6th move right away
    setVisitedIds((prev) => {
      const next = new Set(prev);
      next.add(id);
      if (next.size >= 3) onMarkProgress('tab-branches');
      return next;
    });
    playChessSound('move', soundEnabled);

    // Briefly follow with Black's main reply so the learner feels the answer
    window.setTimeout(() => {
      setStep((curr) => (curr === 1 ? 2 : curr));
    }, 650);
  };

  if (!activeBranch || !activeFrame) return null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-6">
        <ChessBoard
          fen={activeFrame.fen}
          orientation={orientation}
          theme={boardTheme}
          lastMove={activeFrame.lastMove}
          arrows={step >= 1 ? activeBranch.arrows ?? [] : []}
          ariaLabel={`Branching response board for ${activeBranch.opponentMoveLabel}`}
        />
        <PlaybackBar
          ply={step}
          maxPly={maxStep}
          onStart={() => setStep(0)}
          onPrev={() => setStep((s) => Math.max(0, s - 1))}
          onNext={() => {
            const next = Math.min(maxStep, step + 1);
            setStep(next);
            triggerMoveSound(frames[basePly + next], soundEnabled);
          }}
          onEnd={() => setStep(maxStep)}
          onFlip={() => setOrientation((o) => (o === 'white' ? 'black' : 'white'))}
          theme={boardTheme}
          onToggleTheme={onToggleTheme}
          soundEnabled={soundEnabled}
          onToggleSound={onToggleSound}
        />
      </div>

      <div className="lg:col-span-6 space-y-5">
        <div className="space-y-1">
          <h2 className="text-xl font-bold text-white">If they play this, you play that</h2>
          <p className="text-sm text-[#9CA3AF]">
            Starting after 5...a6. Click any White 6th move to animate your reply and the rule of thumb.
          </p>
        </div>

        {/* Opponent 6th-move buttons */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {branches.map((branch) => {
            const isSelected = branch.id === activeBranch.id;
            const visited = visitedIds.has(branch.id);
            return (
              <button
                key={branch.id}
                type="button"
                onClick={() => selectBranch(branch.id)}
                className={`text-left px-3 py-2.5 rounded-lg border transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-emerald-600/20 border-emerald-500/60 text-white'
                    : 'bg-[#14171D] border-[#242934] text-[#D1D5DB] hover:border-[#3D4656]'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="font-mono text-sm font-semibold">6.{branch.opponentMove}</span>
                  {visited && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />}
                </div>
                <span className="block text-[11px] text-[#9CA3AF] truncate mt-0.5">
                  {branch.difficulty}
                </span>
              </button>
            );
          })}
        </div>

        {/* Selected Branch Explanation */}
        <div className="bg-[#14171D] border border-[#262C37] rounded-xl p-5 space-y-4">
          <div className="space-y-1">
            <div className="flex items-center justify-between gap-2 text-xs text-[#9CA3AF]">
              <span>{activeBranch.opponentMoveLabel}</span>
              <span>{activeBranch.difficulty}</span>
            </div>
            <p className="text-lg font-semibold text-emerald-400">
              &ldquo;{activeBranch.ruleOfThumb}&rdquo;
            </p>
          </div>

          <p className="text-sm text-[#D1D5DB] leading-relaxed">{activeBranch.explanation}</p>

          <div className="space-y-1.5 pt-2 border-t border-[#222730]">
            <p className="text-xs text-[#8D95A5]">Quick line (click moves to jump)</p>
            <div className="flex flex-wrap items-center gap-1.5 font-mono text-xs tabular-nums">
              <button
                type="button"
                onClick={() => setStep(1)}
                className={`px-2 py-1 rounded cursor-pointer ${
                  step === 1
                    ? 'bg-amber-500/25 text-amber-200 font-semibold'
                    : 'bg-[#1D222B] text-[#CBD5E1] hover:bg-[#282F3B]'
                }`}
              >
                6.{activeBranch.opponentMove}
              </button>
              {activeBranch.replyMoves.map((m, idx) => {
                const moveStep = idx + 2;
                const movePly = basePly + moveStep;
                return (
                  <button
                    key={`${m}-${idx}`}
                    type="button"
                    onClick={() => {
                      setStep(moveStep);
                      triggerMoveSound(frames[movePly], soundEnabled);
                    }}
                    className={`px-2 py-1 rounded cursor-pointer ${
                      step === moveStep
                        ? 'bg-emerald-600/30 text-emerald-200 font-semibold'
                        : 'bg-[#1D222B] text-[#CBD5E1] hover:bg-[#282F3B]'
                    }`}
                  >
                    {formatPlyMoveLabel(movePly, m)}
                  </button>
                );
              })}
            </div>
          </div>

          {activeBranch.advancedNote && (
            <div className="bg-[#1B1F27] border border-amber-500/25 rounded-lg p-3 text-xs text-amber-200/90 leading-relaxed">
              {activeBranch.advancedNote}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 5. Traps and Tactics (+ Spot the Tactic Puzzle)                            */
/* -------------------------------------------------------------------------- */
export const TrapsTab: React.FC<CommonBoardProps> = ({
  opening,
  boardTheme,
  onToggleTheme,
  soundEnabled,
  onToggleSound,
  onMarkProgress,
}) => {
  const traps = opening.traps ?? [];
  const puzzles = opening.puzzles ?? [];
  const [subMode, setSubMode] = useState<'traps' | 'puzzle'>('traps');
  const [trapIdx, setTrapIdx] = useState(0);
  const [trapPly, setTrapPly] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [orientation, setOrientation] = useState<PlayerSide>(opening.side);

  // Puzzle state
  const [puzzleIdx, setPuzzleIdx] = useState(0);
  const [puzzleFen, setPuzzleFen] = useState('');
  const [puzzleLastMove, setPuzzleLastMove] = useState<{ from: string; to: string } | null>(null);
  const [puzzleStatus, setPuzzleStatus] = useState<'idle' | 'solved' | 'wrong'>('idle');
  const [puzzleSolvedSan, setPuzzleSolvedSan] = useState<string>('');
  const [puzzleMessage, setPuzzleMessage] = useState('');
  const [showHint, setShowHint] = useState(false);

  const activeTrap = traps[trapIdx];
  const trapFrames = useMemo(
    () => (activeTrap ? buildReplayFrames(activeTrap.moves.map((m) => m.san)) : []),
    [activeTrap]
  );

  // Start trap view near the dramatic end so learners immediately see the position, or let them play from start
  useEffect(() => {
    if (trapFrames.length > 0) {
      setTrapPly(Math.max(0, trapFrames.length - 4));
      setIsPlaying(false);
    }
  }, [trapIdx, trapFrames.length]);

  useEffect(() => {
    if (!isPlaying || subMode !== 'traps') return;
    if (trapPly >= trapFrames.length - 1) {
      setIsPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      const next = trapPly + 1;
      setTrapPly(next);
      triggerMoveSound(trapFrames[next], soundEnabled);
    }, 1250);
    return () => window.clearTimeout(timer);
  }, [isPlaying, trapPly, trapFrames, subMode, soundEnabled]);

  const activePuzzle = puzzles[puzzleIdx];
  const resetPuzzle = (idx: number) => {
    const p = puzzles[idx];
    if (!p) return;
    const frames = buildReplayFrames(p.setupMoves);
    const last = frames[frames.length - 1];
    setPuzzleFen(last.fen);
    setPuzzleLastMove(last.lastMove);
    setPuzzleStatus('idle');
    setPuzzleSolvedSan('');
    setPuzzleMessage('');
    setShowHint(false);
  };

  useEffect(() => {
    resetPuzzle(puzzleIdx);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [puzzleIdx]);

  const handlePuzzleMove = (from: string, to: string, promotion?: string): boolean => {
    if (!activePuzzle || puzzleStatus === 'solved') return false;
    const chess = new Chess(puzzleFen);
    const move = chess.move({ from, to, promotion: promotion || 'q' });
    if (!move) return false;

    const isCorrect =
      move.san === activePuzzle.solutionSan ||
      (activePuzzle.altSolutionsSan?.includes(move.san) ?? false);

    if (isCorrect) {
      setPuzzleFen(chess.fen());
      setPuzzleLastMove({ from: move.from, to: move.to });
      setPuzzleStatus('solved');
      setPuzzleSolvedSan(move.san);
      setPuzzleMessage(activePuzzle.explanation);
      playChessSound('success', soundEnabled);
      onMarkProgress('tab-traps');
      return true;
    } else {
      setPuzzleStatus('wrong');
      setPuzzleMessage(activePuzzle.wrongMoveFeedback);
      playChessSound('error', soundEnabled);
      return false;
    }
  };

  const currentTrapFrame = trapFrames[trapPly] ?? trapFrames[0];
  const currentTrapMove = trapPly > 0 && activeTrap ? activeTrap.moves[trapPly - 1] : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-white">Traps &amp; Tactics</h2>
          <p className="text-sm text-[#9CA3AF]">
            Verified tactical motifs and a quick &ldquo;spot the tactic&rdquo; challenge.
          </p>
        </div>
        <div className="flex items-center gap-1 p-1 bg-[#14171D] border border-[#242934] rounded-lg">
          <button
            type="button"
            onClick={() => setSubMode('traps')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
              subMode === 'traps' ? 'bg-[#262C37] text-white' : 'text-[#9CA3AF] hover:text-white'
            }`}
          >
            Trap Walkthroughs
          </button>
          <button
            type="button"
            onClick={() => setSubMode('puzzle')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
              subMode === 'puzzle' ? 'bg-[#262C37] text-white' : 'text-[#9CA3AF] hover:text-white'
            }`}
          >
            Spot the Tactic ({puzzles.length})
          </button>
        </div>
      </div>

      {subMode === 'traps' && activeTrap && currentTrapFrame && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-6">
            <ChessBoard
              fen={currentTrapFrame.fen}
              orientation={orientation}
              theme={boardTheme}
              lastMove={currentTrapFrame.lastMove}
              arrows={currentTrapMove?.arrows ?? []}
              highlights={currentTrapMove?.highlights ?? []}
              ariaLabel={activeTrap.title}
            />
            <PlaybackBar
              ply={trapPly}
              maxPly={trapFrames.length - 1}
              isPlaying={isPlaying}
              onStart={() => {
                setIsPlaying(false);
                setTrapPly(0);
              }}
              onPrev={() => {
                setIsPlaying(false);
                setTrapPly((p) => Math.max(0, p - 1));
              }}
              onNext={() => {
                setIsPlaying(false);
                const next = Math.min(trapFrames.length - 1, trapPly + 1);
                setTrapPly(next);
                triggerMoveSound(trapFrames[next], soundEnabled);
              }}
              onEnd={() => {
                setIsPlaying(false);
                setTrapPly(trapFrames.length - 1);
              }}
              onTogglePlay={() => {
                if (trapPly >= trapFrames.length - 1) {
                  setTrapPly(0);
                  setIsPlaying(true);
                } else {
                  setIsPlaying((p) => !p);
                }
              }}
              onFlip={() => setOrientation((o) => (o === 'white' ? 'black' : 'white'))}
              theme={boardTheme}
              onToggleTheme={onToggleTheme}
              soundEnabled={soundEnabled}
              onToggleSound={onToggleSound}
            />
          </div>

          <div className="lg:col-span-6 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {traps.map((t, idx) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTrapIdx(idx)}
                  className={`text-left p-3.5 rounded-xl border transition-colors cursor-pointer space-y-1 ${
                    idx === trapIdx
                      ? 'bg-[#1A2120] border-emerald-500/60'
                      : 'bg-[#14171D] border-[#242934] hover:border-[#3A4252]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-[11px] text-[#9CA3AF]">
                    <span>Trap {idx + 1}</span>
                    <span>{t.difficulty}</span>
                  </div>
                  <p className="text-sm font-semibold text-white">{t.title}</p>
                </button>
              ))}
            </div>

            <div className="bg-[#14171D] border border-[#262C37] rounded-xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-base font-semibold text-white tabular-nums">
                  {formatPlyMoveLabel(trapPly, currentTrapFrame.san)}
                </span>
                <span className="text-xs text-[#8D95A5] tabular-nums">
                  Move {trapPly} / {trapFrames.length - 1}
                </span>
              </div>
              <p className="text-sm text-[#D1D5DB] leading-relaxed">
                {currentTrapMove ? currentTrapMove.comment : activeTrap.setupSummary}
              </p>
            </div>

            <div className="bg-[#14171D] border border-[#242934] rounded-xl p-4 space-y-1.5">
              <p className="text-xs font-semibold text-amber-400">Remember this</p>
              <p className="text-sm text-[#CBD5E1] leading-relaxed">{activeTrap.takeaway}</p>
            </div>
          </div>
        </div>
      )}

      {subMode === 'puzzle' && activePuzzle && puzzleFen && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-6">
            <ChessBoard
              fen={puzzleFen}
              orientation={activePuzzle.sideToMove === 'w' ? 'white' : 'black'}
              theme={boardTheme}
              lastMove={puzzleLastMove}
              arrows={puzzleStatus === 'solved' ? activePuzzle.arrowsOnSolve ?? [] : []}
              interactive={puzzleStatus !== 'solved'}
              onMove={handlePuzzleMove}
              ariaLabel={activePuzzle.title}
            />
          </div>

          <div className="lg:col-span-6 space-y-4">
            <div className="flex flex-wrap gap-2">
              {puzzles.map((p, idx) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPuzzleIdx(idx)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer transition-colors ${
                    idx === puzzleIdx
                      ? 'bg-emerald-600/20 text-emerald-300 border border-emerald-500/40'
                      : 'bg-[#14171D] text-[#9CA3AF] border border-[#242934] hover:text-white'
                  }`}
                >
                  Puzzle {idx + 1}: {p.sideToMove === 'w' ? 'White to play' : 'Black to play'}
                </button>
              ))}
            </div>

            <div className="bg-[#14171D] border border-[#262C37] rounded-xl p-5 space-y-3">
              <p className="text-xs font-medium text-emerald-400">
                {activePuzzle.sideToMove === 'w' ? 'White to move' : 'Black to move'} — click a piece to play
              </p>
              <h3 className="text-lg font-bold text-white">{activePuzzle.title}</h3>
              <p className="text-sm text-[#D1D5DB] leading-relaxed">{activePuzzle.prompt}</p>

              <div className="flex flex-wrap items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowHint((h) => !h)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#1F242E] hover:bg-[#2A313E] text-xs font-medium text-[#E5E7EB] cursor-pointer"
                >
                  <Lightbulb className="w-3.5 h-3.5 text-amber-400" />
                  {showHint ? 'Hide hint' : 'Show hint'}
                </button>
                <button
                  type="button"
                  onClick={() => resetPuzzle(puzzleIdx)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#1F242E] hover:bg-[#2A313E] text-xs font-medium text-[#E5E7EB] cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset
                </button>
              </div>

              {showHint && (
                <p className="text-xs text-amber-200/90 bg-amber-500/10 border border-amber-500/20 rounded-lg p-3">
                  {activePuzzle.hint}
                </p>
              )}

              {puzzleStatus === 'solved' && (
                <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-lg p-3.5 space-y-1.5">
                  <p className="text-xs font-semibold text-emerald-300 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" />
                    Nailed it! ({puzzleSolvedSan || activePuzzle.solutionSan})
                  </p>
                  <p className="text-xs text-[#D1D5DB] leading-relaxed">{puzzleMessage}</p>
                </div>
              )}

              {puzzleStatus === 'wrong' && (
                <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-3.5 space-y-1">
                  <p className="text-xs font-semibold text-amber-300 flex items-center gap-1.5">
                    <HelpCircle className="w-4 h-4" />
                    Try again
                  </p>
                  <p className="text-xs text-[#D1D5DB] leading-relaxed">{puzzleMessage}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 6. Common Mistakes                                                         */
/* -------------------------------------------------------------------------- */
export const MistakesTab: React.FC<{
  opening: OpeningData;
  boardTheme: BoardTheme;
  soundEnabled: boolean;
  onMarkProgress: (key: string) => void;
}> = ({ opening, boardTheme, soundEnabled, onMarkProgress }) => {
  const mistakes = opening.commonMistakes ?? [];
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [step, setStep] = useState(2); // 0 = before, 1 = mistake, 2 = punishment
  const [expandedIdx, setExpandedIdx] = useState<number | null>(0);

  useEffect(() => {
    onMarkProgress('tab-mistakes');
  }, [onMarkProgress]);

  const active = mistakes[selectedIdx];
  const frames = useMemo(() => {
    if (!active) return [];
    return buildReplayFrames([...active.demoSetupMoves, active.mistakeMove, active.punishmentMove]);
  }, [active]);

  const basePly = active ? active.demoSetupMoves.length : 0;
  const frame = frames[basePly + step] ?? frames[0];

  if (!active || !frame) return null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-5 space-y-3">
        <ChessBoard
          fen={frame.fen}
          orientation={opening.side}
          theme={boardTheme}
          lastMove={frame.lastMove}
          arrows={step === 2 ? active.arrows ?? [] : []}
          ariaLabel={active.title}
        />
        <div className="flex items-center gap-1.5 bg-[#14171D] border border-[#242934] rounded-lg p-1">
          {[
            { s: 0, label: 'Before' },
            { s: 1, label: `Mistake: ${active.mistakeMove}` },
            { s: 2, label: `Reply: ${active.punishmentMove}` },
          ].map((btn) => (
            <button
              key={btn.s}
              type="button"
              onClick={() => {
                setStep(btn.s);
                if (btn.s > 0) triggerMoveSound(frames[basePly + btn.s], soundEnabled);
              }}
              className={`flex-1 py-2 px-2 rounded text-xs font-medium transition-colors cursor-pointer whitespace-nowrap truncate ${
                step === btn.s
                  ? btn.s === 2
                    ? 'bg-red-500/20 text-red-200'
                    : 'bg-[#262C37] text-white'
                  : 'text-[#9CA3AF] hover:text-white'
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>

      <div className="lg:col-span-7 space-y-3">
        <div className="space-y-1 pb-2">
          <h2 className="text-xl font-bold text-white">Common mistakes to avoid</h2>
          <p className="text-sm text-[#9CA3AF]">
            Spot these early and you&apos;ll immediately survive the sharpest Najdorf games.
          </p>
        </div>

        {mistakes.map((m, idx) => {
          const isOpen = expandedIdx === idx;
          const isActive = selectedIdx === idx;
          return (
            <div
              key={m.id}
              className={`bg-[#14171D] border rounded-xl transition-colors overflow-hidden ${
                isActive ? 'border-amber-500/50' : 'border-[#242934]'
              }`}
            >
              <button
                type="button"
                onClick={() => {
                  setSelectedIdx(idx);
                  setExpandedIdx(isOpen ? null : idx);
                  setStep(2);
                }}
                className="w-full flex items-center justify-between gap-3 p-4 text-left cursor-pointer hover:bg-[#191D25] transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                  <span className="text-sm font-semibold text-white truncate">
                    {idx + 1}. {m.title}
                  </span>
                </div>
                {isOpen ? (
                  <ChevronUp className="w-4 h-4 text-[#9CA3AF] shrink-0" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-[#9CA3AF] shrink-0" />
                )}
              </button>
              {isOpen && (
                <div className="px-4 pb-4 pt-1 space-y-2.5 border-t border-[#20252F] text-sm">
                  <p className="text-[#9CA3AF]">
                    <span className="font-medium text-[#E5E7EB]">The habit: </span>
                    {m.badHabit}
                  </p>
                  <p className="text-[#9CA3AF]">
                    <span className="font-medium text-amber-300">Why it hurts: </span>
                    {m.whyItHurts}
                  </p>
                  <p className="text-[#CBD5E1]">
                    <span className="font-medium text-emerald-400">Do this instead: </span>
                    {m.fixInstead}
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 7. Model Game (Honest Verified PGN Loader)                                 */
/* -------------------------------------------------------------------------- */
export const ModelGameTab: React.FC<CommonBoardProps> = ({
  opening,
  boardTheme,
  onToggleTheme,
  soundEnabled,
  onToggleSound,
  onMarkProgress,
}) => {
  const modelGame = opening.modelGame;
  const [pgnInput, setPgnInput] = useState(modelGame?.pgn ?? '');
  const [loadedMoves, setLoadedMoves] = useState<string[]>([]);
  const [headers, setHeaders] = useState<Record<string, string>>({});
  const [pgnError, setPgnError] = useState<string | null>(null);
  const [ply, setPly] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [orientation, setOrientation] = useState<PlayerSide>(opening.side);

  const frames = useMemo(() => buildReplayFrames(loadedMoves), [loadedMoves]);

  useEffect(() => {
    if (!isPlaying || loadedMoves.length === 0) return;
    if (ply >= frames.length - 1) {
      setIsPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      const next = ply + 1;
      setPly(next);
      triggerMoveSound(frames[next], soundEnabled);
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [isPlaying, ply, frames, loadedMoves.length, soundEnabled]);

  const handleLoadPgn = () => {
    setPgnError(null);
    const trimmed = pgnInput.trim();
    if (!trimmed) {
      setPgnError('Paste a PGN first to load it onto the board.');
      return;
    }
    try {
      const chess = new Chess();
      chess.loadPgn(trimmed);
      const history = chess.history();
      if (history.length === 0) {
        setPgnError('No legal moves were found in that PGN.');
        return;
      }
      setLoadedMoves(history);
      setHeaders(chess.getHeaders());
      setPly(0);
      setIsPlaying(false);
      onMarkProgress('tab-model-game');
      playChessSound('success', soundEnabled);
    } catch {
      setPgnError('Could not parse that PGN. Double-check the notation and try again.');
      playChessSound('error', soundEnabled);
    }
  };

  const currentFrame = frames[ply] ?? frames[0];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-6">
        <ChessBoard
          fen={currentFrame?.fen ?? new Chess().fen()}
          orientation={orientation}
          theme={boardTheme}
          lastMove={currentFrame?.lastMove ?? null}
          ariaLabel="Model game replay board"
        />
        <PlaybackBar
          ply={ply}
          maxPly={Math.max(0, frames.length - 1)}
          isPlaying={isPlaying}
          onStart={() => {
            setIsPlaying(false);
            setPly(0);
          }}
          onPrev={() => {
            setIsPlaying(false);
            setPly((p) => Math.max(0, p - 1));
          }}
          onNext={() => {
            setIsPlaying(false);
            const next = Math.min(frames.length - 1, ply + 1);
            setPly(next);
            triggerMoveSound(frames[next], soundEnabled);
          }}
          onEnd={() => {
            setIsPlaying(false);
            setPly(frames.length - 1);
          }}
          onTogglePlay={
            loadedMoves.length > 0
              ? () => {
                  if (ply >= frames.length - 1) {
                    setPly(0);
                    setIsPlaying(true);
                  } else {
                    setIsPlaying((p) => !p);
                  }
                }
              : undefined
          }
          onFlip={() => setOrientation((o) => (o === 'white' ? 'black' : 'white'))}
          theme={boardTheme}
          onToggleTheme={onToggleTheme}
          soundEnabled={soundEnabled}
          onToggleSound={onToggleSound}
        />
      </div>

      <div className="lg:col-span-6 space-y-4">
        <div className="space-y-1">
          <h2 className="text-xl font-bold text-white">{modelGame?.title ?? 'Model Game'}</h2>
          <p className="text-sm text-[#9CA3AF] leading-relaxed">
            {modelGame?.placeholderNote}
          </p>
        </div>

        <div className="bg-[#14171D] border border-[#242934] rounded-xl p-4 space-y-3">
          <label htmlFor="pgn-textarea" className="block text-xs font-medium text-[#D1D5DB]">
            Paste a Najdorf PGN (moves validated live with chess.js)
          </label>
          <textarea
            id="pgn-textarea"
            value={pgnInput}
            onChange={(e) => setPgnInput(e.target.value)}
            rows={5}
            placeholder="[White &quot;...&quot;]&#10;[Black &quot;...&quot;]&#10;1. e4 c5 2. Nf3 d6 3. d4 cxd4 4. Nxd4 Nf6 5. Nc3 a6 6. Be3 e5 ..."
            className="w-full rounded-lg bg-[#0E1013] border border-[#2B313C] px-3 py-2 text-xs font-mono text-[#E5E7EB] placeholder-[#525A6B] focus:outline-none focus:border-emerald-500 resize-y"
          />
          {pgnError && <p className="text-xs text-red-400">{pgnError}</p>}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleLoadPgn}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              Load PGN
            </button>
            <button
              type="button"
              onClick={() => {
                if (opening.mainLine) {
                  const pgn = opening.mainLine.moves
                    .map((m, i) => (i % 2 === 0 ? `${i / 2 + 1}. ${m.san}` : m.san))
                    .join(' ');
                  setPgnInput(pgn);
                }
              }}
              className="px-3 py-2 rounded-lg bg-[#1F242E] hover:bg-[#2A313E] text-[#CBD5E1] text-xs font-medium cursor-pointer"
            >
              Try English Attack sample
            </button>
          </div>
        </div>

        {loadedMoves.length > 0 && (
          <div className="bg-[#14171D] border border-[#242934] rounded-xl p-4 space-y-2.5">
            {(headers.White || headers.Black) && (
              <p className="text-sm font-semibold text-white">
                {headers.White || 'White'} vs. {headers.Black || 'Black'}
                {headers.Event ? ` · ${headers.Event}` : ''}
              </p>
            )}
            <div className="max-h-[160px] overflow-y-auto flex flex-wrap gap-1 font-mono text-xs tabular-nums">
              {loadedMoves.map((san, idx) => (
                <button
                  key={`${san}-${idx}`}
                  type="button"
                  onClick={() => setPly(idx + 1)}
                  className={`px-1.5 py-0.5 rounded cursor-pointer ${
                    ply === idx + 1
                      ? 'bg-emerald-600/30 text-emerald-200 font-semibold'
                      : 'text-[#CBD5E1] hover:bg-[#232832]'
                  }`}
                >
                  {formatPlyMoveLabel(idx + 1, san)}
                </button>
              ))}
            </div>
          </div>
        )}

        {modelGame?.suggestedGames && (
          <div className="bg-[#14171D] border border-[#242934] rounded-xl p-4 space-y-2">
            <p className="text-xs font-semibold text-[#9CA3AF]">Where to find great PGNs</p>
            <div className="space-y-2">
              {modelGame.suggestedGames.map((g) => (
                <div key={g.players} className="text-xs">
                  <span className="font-medium text-white">{g.players}</span>
                  <span className="text-[#6B7280]"> · {g.event}</span>
                  <p className="text-[#9CA3AF] mt-0.5">{g.theme}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
