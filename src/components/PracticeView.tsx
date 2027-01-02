import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Chess, type Square } from 'chess.js';
import {
  CheckCircle2,
  Eye,
  HelpCircle,
  Lightbulb,
  RotateCcw,
  Shuffle,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { OpeningData } from '../types/opening';
import { ChessBoard, type BlindfoldLevel, type BoardTheme } from './ChessBoard';
import { buildReplayFrames, findSquaresForPiece, formatPlyMoveLabel, triggerMoveSound } from '../lib/chessHelpers';
import { playChessSound } from '../lib/sounds';

export type PracticeMode = 'guided' | 'simulator' | 'quiz' | 'blindfold';

interface PracticeViewProps {
  opening: OpeningData;
  boardTheme: BoardTheme;
  onToggleTheme: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onMarkProgress: (key: string) => void;
  initialMode?: PracticeMode;
}

export const PracticeView: React.FC<PracticeViewProps> = ({
  opening,
  boardTheme,
  onToggleTheme,
  soundEnabled,
  onToggleSound,
  onMarkProgress,
  initialMode = 'guided',
}) => {
  const [mode, setMode] = useState<PracticeMode>(initialMode);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-white">Practice &amp; Drills</h2>
          <p className="text-sm text-[#9CA3AF]">
            Build muscle memory for the ideas — gentle guidance, zero harsh penalties.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-[#14171D] border border-[#242934] rounded-lg">
          {(
            [
              { id: 'guided', label: 'Guided' },
              { id: 'simulator', label: 'Opponent Sim' },
              { id: 'quiz', label: 'Quiz' },
              { id: 'blindfold', label: 'Blindfold' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setMode(item.id)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                mode === item.id ? 'bg-[#262C37] text-white' : 'text-[#9CA3AF] hover:text-white'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {mode === 'guided' && (
        <GuidedPractice
          opening={opening}
          boardTheme={boardTheme}
          onToggleTheme={onToggleTheme}
          soundEnabled={soundEnabled}
          onToggleSound={onToggleSound}
          onComplete={() => onMarkProgress('practice-guided')}
        />
      )}

      {mode === 'simulator' && (
        <OpponentSimulator
          opening={opening}
          boardTheme={boardTheme}
          onToggleTheme={onToggleTheme}
          soundEnabled={soundEnabled}
          onToggleSound={onToggleSound}
          onComplete={() => onMarkProgress('practice-simulator')}
        />
      )}

      {mode === 'quiz' && (
        <QuizMode
          opening={opening}
          boardTheme={boardTheme}
          soundEnabled={soundEnabled}
          onComplete={() => onMarkProgress('practice-quiz')}
        />
      )}

      {mode === 'blindfold' && (
        <BlindfoldMode
          opening={opening}
          boardTheme={boardTheme}
          soundEnabled={soundEnabled}
          onToggleSound={onToggleSound}
          onComplete={() => onMarkProgress('practice-blindfold')}
        />
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Guided Practice                                                            */
/* -------------------------------------------------------------------------- */
const GuidedPractice: React.FC<{
  opening: OpeningData;
  boardTheme: BoardTheme;
  onToggleTheme: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onComplete: () => void;
}> = ({ opening, boardTheme, onToggleTheme, soundEnabled, onToggleSound, onComplete }) => {
  const mainLine = opening.mainLine;
  const moves = mainLine?.moves ?? [];
  const frames = useMemo(() => buildReplayFrames(moves.map((m) => m.san)), [moves]);

  // Start at ply 1 (after 1.e4) so Black immediately plays 1...c5
  const [ply, setPly] = useState(1);
  const [feedback, setFeedback] = useState<{
    tone: 'neutral' | 'good' | 'gentle';
    title: string;
    body: string;
  }>({
    tone: 'neutral',
    title: 'Your turn as Black',
    body: 'White opened with 1.e4. Click a piece to play the Sicilian counterattack.',
  });
  const [showHint, setShowHint] = useState(false);
  const [deviations, setDeviations] = useState(0);
  const autoTimerRef = useRef<number | null>(null);

  const isFinished = ply >= moves.length;
  const expectedMove = !isFinished ? moves[ply] : null;
  const isUserTurn = !isFinished && ply % 2 === 1; // Black moves on odd ply index (1, 3, 5...)

  useEffect(() => {
    return () => {
      if (autoTimerRef.current) window.clearTimeout(autoTimerRef.current);
    };
  }, []);

  const reset = () => {
    if (autoTimerRef.current) window.clearTimeout(autoTimerRef.current);
    setPly(1);
    setShowHint(false);
    setDeviations(0);
    setFeedback({
      tone: 'neutral',
      title: 'Fresh run — your turn',
      body: 'White opened with 1.e4. Fight for d4 from the flank.',
    });
  };

  const handleMove = (from: string, to: string, promotion?: string): boolean => {
    if (!isUserTurn || !expectedMove) return false;
    const frame = frames[ply];
    const chess = new Chess(frame.fen);
    const played = chess.move({ from, to, promotion: promotion || 'q' });
    if (!played) return false;

    if (played.san === expectedMove.san) {
      const nextPly = ply + 1;
      setPly(nextPly);
      setShowHint(false);
      triggerMoveSound(frames[nextPly], soundEnabled);

      if (nextPly >= moves.length) {
        setFeedback({
          tone: 'good',
          title: 'Line complete!',
          body: `You steered the Najdorf English Attack all the way to move 14 (${deviations} deviation${
            deviations === 1 ? '' : 's'
          }).`,
        });
        playChessSound('success', soundEnabled);
        onComplete();
        return true;
      }

      setFeedback({
        tone: 'good',
        title: `Nice — ${formatPlyMoveLabel(nextPly, expectedMove.san)}`,
        body: expectedMove.comment,
      });

      // Automatically play White's next move
      autoTimerRef.current = window.setTimeout(() => {
        const whitePly = nextPly + 1;
        if (whitePly <= moves.length) {
          setPly(whitePly);
          triggerMoveSound(frames[whitePly], soundEnabled);
        }
      }, 650);
      return true;
    } else {
      setDeviations((d) => d + 1);
      playChessSound('error', soundEnabled);
      setFeedback({
        tone: 'gentle',
        title: `${played.san} is legal, just off the main idea`,
        body: `Here the main line prefers ${expectedMove.san}. ${expectedMove.comment} Try that move on the board!`,
      });
      return false;
    }
  };

  const currentFrame = frames[ply] ?? frames[0];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-6 space-y-2.5">
        <ChessBoard
          fen={currentFrame.fen}
          orientation="black"
          theme={boardTheme}
          lastMove={currentFrame.lastMove}
          arrows={showHint && expectedMove?.arrows ? expectedMove.arrows : []}
          interactive={isUserTurn}
          onMove={handleMove}
          ariaLabel="Guided Najdorf practice board"
        />
        <div className="flex items-center justify-between text-xs text-[#9CA3AF]">
          <span className="tabular-nums">
            Progress: {Math.min(Math.floor(ply / 2), 14)} / 14 moves
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleTheme}
              className="px-2 py-1 rounded hover:bg-[#1E232C] text-[#CBD5E1] cursor-pointer"
            >
              {boardTheme === 'green' ? 'Brown board' : 'Green board'}
            </button>
            <button
              type="button"
              onClick={onToggleSound}
              className="p-1 rounded hover:bg-[#1E232C] text-[#CBD5E1] cursor-pointer"
              aria-label="Toggle sound"
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>

      <div className="lg:col-span-6 space-y-4">
        <div
          className={`bg-[#14171D] border rounded-xl p-5 space-y-2.5 ${
            feedback.tone === 'good'
              ? 'border-emerald-500/40'
              : feedback.tone === 'gentle'
              ? 'border-amber-500/40'
              : 'border-[#242934]'
          }`}
        >
          <p
            className={`text-xs font-semibold ${
              feedback.tone === 'good'
                ? 'text-emerald-400'
                : feedback.tone === 'gentle'
                ? 'text-amber-400'
                : 'text-[#9CA3AF]'
            }`}
          >
            {feedback.title}
          </p>
          <p className="text-sm text-[#E5E7EB] leading-relaxed">{feedback.body}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowHint((h) => !h)}
            disabled={isFinished}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1A1E25] hover:bg-[#252B36] border border-[#2C3340] text-xs font-medium text-[#E5E7EB] cursor-pointer disabled:opacity-40"
          >
            <Lightbulb className="w-3.5 h-3.5 text-amber-400" />
            {showHint && expectedMove ? `Hint: play ${expectedMove.san}` : 'Give me a hint'}
          </button>
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1A1E25] hover:bg-[#252B36] border border-[#2C3340] text-xs font-medium text-[#E5E7EB] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Restart line
          </button>
        </div>

        <div className="bg-[#14171D] border border-[#242934] rounded-xl p-4 space-y-2">
          <p className="text-xs text-[#9CA3AF]">
            Current phase goal: focus on the plan behind every move. If you slip off the main line, we gently steer you back — no red buzzers.
          </p>
          <div className="h-1.5 w-full rounded-full bg-[#222730] overflow-hidden">
            <div
              className="h-full bg-emerald-500 transition-all duration-300"
              style={{ width: `${Math.round((ply / Math.max(1, moves.length)) * 100)}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Opponent Simulator                                                         */
/* -------------------------------------------------------------------------- */
const OpponentSimulator: React.FC<{
  opening: OpeningData;
  boardTheme: BoardTheme;
  onToggleTheme: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onComplete: () => void;
}> = ({ opening, boardTheme, onToggleTheme, soundEnabled, onToggleSound, onComplete }) => {
  const branches = opening.branches ?? [];
  const baseMoves = opening.branchBaseMoves ?? [];

  const [branchIdx, setBranchIdx] = useState(0);
  const [status, setStatus] = useState<'waiting' | 'solved' | 'retry'>('waiting');
  const [message, setMessage] = useState('');
  const [streak, setStreak] = useState(0);
  const [fen, setFen] = useState('');
  const [lastMove, setLastMove] = useState<{ from: string; to: string } | null>(null);

  const activeBranch = branches[branchIdx];

  const loadScenario = (idx: number) => {
    const branch = branches[idx];
    if (!branch) return;
    const frames = buildReplayFrames([...baseMoves, branch.opponentMove]);
    const current = frames[frames.length - 1];
    setFen(current.fen);
    setLastMove(current.lastMove);
    setStatus('waiting');
    setMessage('');
    triggerMoveSound(current, soundEnabled);
  };

  useEffect(() => {
    loadScenario(branchIdx);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [branchIdx]);

  const nextRandom = () => {
    if (branches.length <= 1) return;
    let next = Math.floor(Math.random() * branches.length);
    if (next === branchIdx) next = (next + 1) % branches.length;
    setBranchIdx(next);
  };

  const handleMove = (from: string, to: string, promotion?: string): boolean => {
    if (!activeBranch || status === 'solved') return false;
    const chess = new Chess(fen);
    const moved = chess.move({ from, to, promotion: promotion || 'q' });
    if (!moved) return false;

    const expectedReply = activeBranch.replyMoves[0];
    if (moved.san === expectedReply) {
      setFen(chess.fen());
      setLastMove({ from: moved.from, to: moved.to });
      setStatus('solved');
      setStreak((s) => {
        const next = s + 1;
        if (next >= 2) onComplete();
        return next;
      });
      setMessage(activeBranch.explanation);
      playChessSound('success', soundEnabled);
      return true;
    } else {
      setStreak(0);
      setStatus('retry');
      setMessage(
        `Good try (${moved.san}), though against ${activeBranch.opponentMoveLabel} the rule of thumb is: "${activeBranch.ruleOfThumb}" Try ${expectedReply}!`
      );
      playChessSound('error', soundEnabled);
      return false;
    }
  };

  if (!activeBranch || !fen) return null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-6 space-y-2.5">
        <ChessBoard
          fen={fen}
          orientation="black"
          theme={boardTheme}
          lastMove={lastMove}
          arrows={status === 'solved' ? activeBranch.arrows ?? [] : []}
          interactive={status !== 'solved'}
          onMove={handleMove}
          ariaLabel="Opponent simulator board"
        />
        <div className="flex items-center justify-between text-xs text-[#9CA3AF]">
          <span className="tabular-nums">Streak: {streak}</span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleTheme}
              className="px-2 py-1 rounded hover:bg-[#1E232C] text-[#CBD5E1] cursor-pointer"
            >
              {boardTheme === 'green' ? 'Brown board' : 'Green board'}
            </button>
            <button
              type="button"
              onClick={onToggleSound}
              className="p-1 rounded hover:bg-[#1E232C] text-[#CBD5E1] cursor-pointer"
              aria-label="Toggle sound"
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>

      <div className="lg:col-span-6 space-y-4">
        <div className="bg-[#14171D] border border-[#262C37] rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between gap-2 text-xs text-[#9CA3AF]">
            <span>White surprised you with:</span>
            <span>{activeBranch.difficulty}</span>
          </div>
          <h3 className="text-2xl font-bold font-mono text-white">
            {activeBranch.opponentMoveLabel}
          </h3>
          <p className="text-sm text-[#CBD5E1]">
            Play Black&apos;s best 6th move on the board. Don&apos;t memorize — recall the idea.
          </p>

          {status === 'solved' && (
            <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-lg p-3.5 space-y-1.5">
              <p className="text-xs font-semibold text-emerald-300 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                Spot on! Rule: &ldquo;{activeBranch.ruleOfThumb}&rdquo;
              </p>
              <p className="text-xs text-[#D1D5DB] leading-relaxed">{message}</p>
            </div>
          )}

          {status === 'retry' && (
            <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-3.5 space-y-1">
              <p className="text-xs font-semibold text-amber-300 flex items-center gap-1.5">
                <HelpCircle className="w-4 h-4" />
                Gentle nudge
              </p>
              <p className="text-xs text-[#D1D5DB] leading-relaxed">{message}</p>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={nextRandom}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer transition-colors"
          >
            <Shuffle className="w-3.5 h-3.5" />
            Next random reply
          </button>
          <button
            type="button"
            onClick={() => loadScenario(branchIdx)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1A1E25] hover:bg-[#252B36] border border-[#2C3340] text-xs font-medium text-[#E5E7EB] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Replay position
          </button>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Quiz Mode                                                                  */
/* -------------------------------------------------------------------------- */
const QuizMode: React.FC<{
  opening: OpeningData;
  boardTheme: BoardTheme;
  soundEnabled: boolean;
  onComplete: () => void;
}> = ({ opening, boardTheme, soundEnabled, onComplete }) => {
  const questions = opening.quiz ?? [];
  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);

  const q = questions[idx];
  const frames = useMemo(() => {
    if (!q) return [];
    const seq = q.highlightMove ? [...q.setupMoves, q.highlightMove] : q.setupMoves;
    return buildReplayFrames(seq);
  }, [q]);

  const currentFrame = frames[frames.length - 1];

  const handleChoose = (optIdx: number) => {
    if (selected !== null || !q) return;
    setSelected(optIdx);
    const correct = q.options[optIdx].isCorrect;
    if (correct) {
      setScore((s) => s + 1);
      playChessSound('success', soundEnabled);
    } else {
      playChessSound('error', soundEnabled);
    }
    if (idx === questions.length - 1) {
      onComplete();
    }
  };

  if (!q || !currentFrame) return null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-5">
        <ChessBoard
          fen={currentFrame.fen}
          orientation="black"
          theme={boardTheme}
          lastMove={currentFrame.lastMove}
          ariaLabel={`Quiz position ${idx + 1}`}
        />
      </div>

      <div className="lg:col-span-7 space-y-4">
        <div className="flex items-center justify-between text-xs text-[#9CA3AF]">
          <span>
            {q.type === 'idea' ? 'Idea Check' : 'Plan Check'} · Question {idx + 1} of{' '}
            {questions.length}
          </span>
          <span className="tabular-nums font-mono text-emerald-400">Score: {score}</span>
        </div>

        <h3 className="text-xl font-bold text-white leading-snug">{q.question}</h3>

        <div className="space-y-2.5">
          {q.options.map((opt, optIdx) => {
            const isPicked = selected === optIdx;
            const reveal = selected !== null;
            let borderCls = 'border-[#242934] hover:border-[#3D4656] bg-[#14171D]';
            if (reveal && opt.isCorrect) {
              borderCls = 'border-emerald-500/70 bg-emerald-500/10';
            } else if (reveal && isPicked && !opt.isCorrect) {
              borderCls = 'border-amber-500/70 bg-amber-500/10';
            }

            return (
              <button
                key={opt.label}
                type="button"
                onClick={() => handleChoose(optIdx)}
                disabled={reveal}
                className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer disabled:cursor-default space-y-1 ${borderCls}`}
              >
                <p className="text-sm font-semibold text-white">{opt.label}</p>
                {reveal && <p className="text-xs text-[#CBD5E1] leading-relaxed">{opt.detail}</p>}
              </button>
            );
          })}
        </div>

        {selected !== null && (
          <div className="bg-[#14171D] border border-[#262C37] rounded-xl p-4 space-y-3">
            <p className="text-sm text-[#D1D5DB] leading-relaxed">{q.explanation}</p>
            <div className="flex items-center gap-2">
              {idx < questions.length - 1 ? (
                <button
                  type="button"
                  onClick={() => {
                    setIdx((i) => i + 1);
                    setSelected(null);
                  }}
                  className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer"
                >
                  Next Question
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setIdx(0);
                    setSelected(null);
                    setScore(0);
                  }}
                  className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer"
                >
                  Restart Quiz
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Blindfold Mode                                                             */
/* -------------------------------------------------------------------------- */
const BlindfoldMode: React.FC<{
  opening: OpeningData;
  boardTheme: BoardTheme;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onComplete: () => void;
}> = ({ opening, boardTheme, soundEnabled, onToggleSound, onComplete }) => {
  const moves = opening.mainLine?.moves ?? [];
  const frames = useMemo(() => buildReplayFrames(moves.map((m) => m.san)), [moves]);

  const [level, setLevel] = useState<BlindfoldLevel>('faded');
  const [peekActive, setPeekActive] = useState(false);
  const [ply, setPly] = useState(1); // After 1.e4
  const [inputSan, setInputSan] = useState('');
  const [feedback, setFeedback] = useState<string>(
    'Level up your visualization: type Black’s next move in SAN (for example, c5 or Nf6).'
  );
  const [feedbackTone, setFeedbackTone] = useState<'neutral' | 'good' | 'gentle'>('neutral');
  const [knightHelp, setKnightHelp] = useState<string | null>(null);
  const [pingSquares, setPingSquares] = useState<Square[]>([]);
  const [isWaitingForWhite, setIsWaitingForWhite] = useState(false);
  const whiteReplyTimerRef = useRef<number | null>(null);

  const clearWhiteReplyTimer = () => {
    if (whiteReplyTimerRef.current !== null) {
      window.clearTimeout(whiteReplyTimerRef.current);
      whiteReplyTimerRef.current = null;
    }
    setIsWaitingForWhite(false);
  };

  useEffect(() => {
    return () => {
      if (whiteReplyTimerRef.current !== null) {
        window.clearTimeout(whiteReplyTimerRef.current);
      }
    };
  }, []);

  const currentFrame = frames[ply] ?? frames[0];
  const expectedMove = ply < moves.length ? moves[ply] : null;
  const isDone = ply >= moves.length;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!expectedMove || isDone || isWaitingForWhite) return;
    const raw = inputSan.trim();
    if (!raw) return;

    const chess = new Chess(currentFrame.fen);
    try {
      const res = chess.move(raw);
      if (!res) {
        setFeedbackTone('gentle');
        setFeedback(`"${raw}" isn't a legal move here. Check the piece name and square (like c5, d6, or Nf6).`);
        playChessSound('error', soundEnabled);
        return;
      }

      if (res.san === expectedMove.san) {
        const nextPly = ply + 1;
        setPly(nextPly);
        setInputSan('');
        setKnightHelp(null);
        setPingSquares([]);
        triggerMoveSound(frames[nextPly], soundEnabled);

        if (nextPly >= moves.length) {
          setFeedbackTone('good');
          setFeedback('Incredible visualization! You played the entire Najdorf main line blindfolded.');
          playChessSound('success', soundEnabled);
          onComplete();
          return;
        }

        setFeedbackTone('good');
        setFeedback(`Correct! ${formatPlyMoveLabel(nextPly, expectedMove.san)} — ${expectedMove.comment}`);

        // White responds automatically after a brief delay
        clearWhiteReplyTimer();
        setIsWaitingForWhite(true);
        whiteReplyTimerRef.current = window.setTimeout(() => {
          whiteReplyTimerRef.current = null;
          setIsWaitingForWhite(false);
          const whitePly = nextPly + 1;
          if (whitePly <= moves.length) {
            setPly(whitePly);
            triggerMoveSound(frames[whitePly], soundEnabled);
            setFeedback(`White played ${formatPlyMoveLabel(whitePly, moves[whitePly - 1].san)}. Your move!`);
          }
        }, 700);
      } else {
        setFeedbackTone('gentle');
        setFeedback(`"${res.san}" is legal, but the main line plays a different idea here. Hint: ${expectedMove.ideaTag ?? 'check the main plan'}.`);
        playChessSound('error', soundEnabled);
      }
    } catch {
      setFeedbackTone('gentle');
      setFeedback(`Couldn't read "${raw}". Use standard notation like Nf6, cxd4, a6, or O-O.`);
      playChessSound('error', soundEnabled);
    }
  };

  const handleWhereIsKnight = () => {
    const blackKnights = findSquaresForPiece(currentFrame.fen, 'b', 'n');
    setPingSquares(blackKnights);
    if (blackKnights.length === 0) {
      setKnightHelp('You have no knights left on the board.');
    } else {
      setKnightHelp(`Your knight${blackKnights.length > 1 ? 's are' : ' is'} on: ${blackKnights.join(', ')}.`);
    }
    window.setTimeout(() => setPingSquares([]), 2400);
  };

  const reset = () => {
    clearWhiteReplyTimer();
    setPly(1);
    setInputSan('');
    setKnightHelp(null);
    setPingSquares([]);
    setFeedbackTone('neutral');
    setFeedback('Reset to move 1 (after 1.e4). Type Black’s reply!');
  };

  const handleLevelChange = (nextLevel: BlindfoldLevel) => {
    clearWhiteReplyTimer();
    setLevel(nextLevel);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-6">
        <ChessBoard
          fen={currentFrame.fen}
          orientation="black"
          theme={boardTheme}
          lastMove={currentFrame.lastMove}
          blindfold={level}
          peekActive={peekActive}
          pingSquares={pingSquares}
          ariaLabel="Blindfold training board"
        />
      </div>

      <div className="lg:col-span-6 space-y-4">
        {/* Blindfold difficulty selector */}
        <div className="flex flex-wrap gap-1.5 bg-[#14171D] border border-[#242934] rounded-lg p-1">
          {(
            [
              { id: 'faded', label: '1. Pieces Faded' },
              { id: 'hidden', label: '2. Pieces Hidden' },
              { id: 'board-hidden', label: '3. Board Hidden' },
            ] as const
          ).map((lvl) => (
            <button
              key={lvl.id}
              type="button"
              onClick={() => handleLevelChange(lvl.id)}
              className={`flex-1 py-2 px-2.5 rounded-md text-xs font-medium cursor-pointer transition-colors whitespace-nowrap ${
                level === lvl.id ? 'bg-[#262C37] text-white' : 'text-[#9CA3AF] hover:text-white'
              }`}
            >
              {lvl.label}
            </button>
          ))}
        </div>

        <div className="bg-[#14171D] border border-[#262C37] rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between text-xs text-[#9CA3AF]">
            <span className="tabular-nums">
              Last move: <span className="font-mono text-white">{formatPlyMoveLabel(ply, currentFrame.san)}</span>
            </span>
            <span className="tabular-nums">
              Ply {ply} / {moves.length}
            </span>
          </div>

          <form onSubmit={handleSubmit} className="flex items-center gap-2">
            <input
              type="text"
              value={inputSan}
              onChange={(e) => setInputSan(e.target.value)}
              disabled={isDone || isWaitingForWhite}
              placeholder={isWaitingForWhite ? 'White is responding...' : 'Type SAN (e.g. c5, Nf6, a6)'}
              autoComplete="off"
              className="flex-1 h-10 rounded-lg bg-[#0E1013] border border-[#2D3440] px-3 text-sm font-mono text-white placeholder-[#5C6473] focus:outline-none focus:border-emerald-500 disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={isDone || isWaitingForWhite}
              className="h-10 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold cursor-pointer disabled:opacity-40 whitespace-nowrap"
            >
              Play move
            </button>
          </form>

          <p
            className={`text-sm leading-relaxed ${
              feedbackTone === 'good'
                ? 'text-emerald-300'
                : feedbackTone === 'gentle'
                ? 'text-amber-300'
                : 'text-[#CBD5E1]'
            }`}
          >
            {feedback}
          </p>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              onMouseDown={() => setPeekActive(true)}
              onMouseUp={() => setPeekActive(false)}
              onMouseLeave={() => setPeekActive(false)}
              onTouchStart={() => setPeekActive(true)}
              onTouchEnd={() => setPeekActive(false)}
              onTouchCancel={() => setPeekActive(false)}
              onBlur={() => setPeekActive(false)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#1F242E] hover:bg-[#2A313E] text-xs font-medium text-[#E5E7EB] cursor-pointer select-none"
            >
              <Eye className="w-3.5 h-3.5 text-emerald-400" />
              {peekActive ? 'Peeking...' : 'Hold to peek'}
            </button>
            <button
              type="button"
              onClick={handleWhereIsKnight}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#1F242E] hover:bg-[#2A313E] text-xs font-medium text-[#E5E7EB] cursor-pointer"
            >
              <HelpCircle className="w-3.5 h-3.5 text-amber-400" />
              Where is my knight?
            </button>
            <button
              type="button"
              onClick={onToggleSound}
              className="p-2 rounded-lg bg-[#1F242E] hover:bg-[#2A313E] text-[#CBD5E1] cursor-pointer"
              aria-label="Toggle sound"
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={reset}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#1F242E] hover:bg-[#2A313E] text-xs font-medium text-[#E5E7EB] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
          </div>

          {knightHelp && (
            <p className="text-xs font-mono text-emerald-300 bg-emerald-500/10 border border-emerald-500/25 rounded-lg px-3 py-2">
              {knightHelp}
            </p>
          )}
        </div>

        {/* Played Moves History */}
        <div className="bg-[#14171D] border border-[#242934] rounded-xl p-3.5 space-y-2">
          <p className="text-xs text-[#8D95A5]">Moves so far</p>
          <div className="flex flex-wrap gap-1.5 font-mono text-xs text-[#CBD5E1] tabular-nums">
            {moves.slice(0, ply).map((m, i) => (
              <span key={`${m.san}-${i}`} className="px-1.5 py-0.5 rounded bg-[#1D222B]">
                {formatPlyMoveLabel(i + 1, m.san)}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
