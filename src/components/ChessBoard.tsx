import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Chess, type Square } from 'chess.js';
import { ChessPiece, type PieceCode } from './ChessPieces';
import type { BoardArrow, PlayerSide, SquareHighlight } from '../types/opening';

export type BoardTheme = 'green' | 'brown';
export type BlindfoldLevel = 'normal' | 'faded' | 'hidden' | 'board-hidden';

interface TrackedPiece {
  id: number;
  code: PieceCode;
  square: Square;
}

interface ExitingPiece extends TrackedPiece {
  exitKey: number;
}

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'] as const;
const RANKS = ['8', '7', '6', '5', '4', '3', '2', '1'] as const;

const BOARD_THEMES: Record<
  BoardTheme,
  { light: string; dark: string; lastMoveLight: string; lastMoveDark: string; selected: string }
> = {
  green: {
    light: '#EBECD0',
    dark: '#739552',
    lastMoveLight: '#F5F682',
    lastMoveDark: '#B9CA43',
    selected: '#F6F669',
  },
  brown: {
    light: '#F0D9B5',
    dark: '#B58863',
    lastMoveLight: '#F7EC7D',
    lastMoveDark: '#DAC34A',
    selected: '#E9DF6B',
  },
};

const ARROW_COLORS = {
  green: 'rgba(34, 197, 94, 0.88)',
  amber: 'rgba(245, 158, 11, 0.90)',
  red: 'rgba(239, 68, 68, 0.88)',
  blue: 'rgba(56, 189, 248, 0.88)',
};

const HIGHLIGHT_COLORS = {
  green: 'rgba(34, 197, 94, 0.36)',
  amber: 'rgba(245, 158, 11, 0.38)',
  red: 'rgba(239, 68, 68, 0.42)',
  blue: 'rgba(56, 189, 248, 0.36)',
};

function squareToCoords(square: string, orientation: PlayerSide): { col: number; row: number } {
  const fileIdx = square.charCodeAt(0) - 97; // a=0..h=7
  const rankIdx = 8 - parseInt(square[1], 10); // 8=0..1=7
  if (orientation === 'white') {
    return { col: fileIdx, row: rankIdx };
  }
  return { col: 7 - fileIdx, row: 7 - rankIdx };
}

function readBoardMap(fen: string): Map<Square, PieceCode> {
  const map = new Map<Square, PieceCode>();
  try {
    const chess = new Chess(fen);
    const board = chess.board();
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const cell = board[r][c];
        if (cell) {
          const sq = `${FILES[c]}${RANKS[r]}` as Square;
          map.set(sq, `${cell.color}${cell.type}` as PieceCode);
        }
      }
    }
  } catch {
    // Ignore malformed FEN gracefully
  }
  return map;
}

function findCheckedKingSquare(fen: string): Square | null {
  try {
    const chess = new Chess(fen);
    if (!chess.inCheck()) return null;
    const turn = chess.turn();
    const board = chess.board();
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const cell = board[r][c];
        if (cell && cell.type === 'k' && cell.color === turn) {
          return `${FILES[c]}${RANKS[r]}` as Square;
        }
      }
    }
  } catch {
    return null;
  }
  return null;
}

export interface ChessBoardProps {
  fen: string;
  orientation?: PlayerSide;
  theme?: BoardTheme;
  lastMove?: { from: string; to: string } | null;
  arrows?: BoardArrow[];
  highlights?: SquareHighlight[];
  interactive?: boolean;
  onMove?: (from: string, to: string, promotion?: string) => boolean | void;
  showCoordinates?: boolean;
  blindfold?: BlindfoldLevel;
  peekActive?: boolean;
  pingSquares?: Square[];
  mini?: boolean;
  className?: string;
  ariaLabel?: string;
}

export const ChessBoard: React.FC<ChessBoardProps> = ({
  fen,
  orientation = 'white',
  theme = 'green',
  lastMove = null,
  arrows = [],
  highlights = [],
  interactive = false,
  onMove,
  showCoordinates = true,
  blindfold = 'normal',
  peekActive = false,
  pingSquares = [],
  mini = false,
  className = '',
  ariaLabel = 'Interactive chess board',
}) => {
  const palette = BOARD_THEMES[theme];
  const [selectedSquare, setSelectedSquare] = useState<Square | null>(null);
  const [promotionPending, setPromotionPending] = useState<{ from: Square; to: Square; color: 'w' | 'b' } | null>(null);

  // Piece tracking for smooth sliding + capture fade animations
  const nextIdRef = useRef(1);
  const exitKeyRef = useRef(1);
  const [pieces, setPieces] = useState<TrackedPiece[]>(() => {
    const map = readBoardMap(fen);
    const initial: TrackedPiece[] = [];
    map.forEach((code, square) => {
      initial.push({ id: nextIdRef.current++, code, square });
    });
    return initial;
  });
  const [exitingPieces, setExitingPieces] = useState<ExitingPiece[]>([]);
  const prevFenRef = useRef(fen);

  useEffect(() => {
    if (fen === prevFenRef.current) return;
    prevFenRef.current = fen;
    setSelectedSquare(null);
    setPromotionPending(null);

    const nextMap = readBoardMap(fen);
    if (mini) {
      const instant: TrackedPiece[] = [];
      nextMap.forEach((code, square) => {
        instant.push({ id: nextIdRef.current++, code, square });
      });
      setPieces(instant);
      setExitingPieces([]);
      return;
    }

    setPieces((prevPieces) => {
      const unmatchedPrev = new Map<Square, TrackedPiece>();
      prevPieces.forEach((p) => unmatchedPrev.set(p.square, p));

      const nextList: TrackedPiece[] = [];
      const claimedPrevIds = new Set<number>();
      const stillToMatch: { square: Square; code: PieceCode }[] = [];

      // 1. Exact same square & same piece stays locked in place
      nextMap.forEach((code, sq) => {
        const existing = unmatchedPrev.get(sq);
        if (existing && existing.code === code) {
          nextList.push({ ...existing });
          claimedPrevIds.add(existing.id);
        } else {
          stillToMatch.push({ square: sq, code });
        }
      });

      const availablePrev = prevPieces.filter((p) => !claimedPrevIds.has(p.id));

      // 2. Match remaining pieces by closest Manhattan distance of identical code (handles moves, castling, captures smoothly)
      for (const target of stillToMatch) {
        let bestIdx = -1;
        let bestDist = Infinity;
        for (let i = 0; i < availablePrev.length; i++) {
          const candidate = availablePrev[i];
          if (candidate.code !== target.code) continue;
          const dc = Math.abs(candidate.square.charCodeAt(0) - target.square.charCodeAt(0));
          const dr = Math.abs(parseInt(candidate.square[1], 10) - parseInt(target.square[1], 10));
          const dist = dc + dr;
          if (dist < bestDist) {
            bestDist = dist;
            bestIdx = i;
          }
        }
        if (bestIdx !== -1) {
          const matched = availablePrev.splice(bestIdx, 1)[0];
          nextList.push({ id: matched.id, code: target.code, square: target.square });
        } else {
          // Promotion or newly appearing piece
          nextList.push({ id: nextIdRef.current++, code: target.code, square: target.square });
        }
      }

      // 3. Any remaining previous pieces were captured — fade them out!
      if (availablePrev.length > 0 && availablePrev.length <= 4) {
        const fadeBatch = availablePrev.map((p) => ({
          ...p,
          exitKey: exitKeyRef.current++,
        }));
        setExitingPieces((prev) => [...prev, ...fadeBatch]);
        window.setTimeout(() => {
          const removeKeys = new Set(fadeBatch.map((b) => b.exitKey));
          setExitingPieces((prev) => prev.filter((item) => !removeKeys.has(item.exitKey)));
        }, 270);
      }

      return nextList;
    });
  }, [fen, mini]);

  const chessInstance = useMemo(() => {
    try {
      return new Chess(fen);
    } catch {
      return new Chess();
    }
  }, [fen]);

  const legalMovesForSelected = useMemo(() => {
    if (!interactive || !selectedSquare) return [];
    return chessInstance.moves({ square: selectedSquare, verbose: true });
  }, [interactive, selectedSquare, chessInstance]);

  const legalTargets = useMemo(() => {
    const map = new Map<Square, { isCapture: boolean; isPromotion: boolean }>();
    for (const m of legalMovesForSelected) {
      map.set(m.to, {
        isCapture: m.flags.includes('c') || m.flags.includes('e'),
        isPromotion: m.flags.includes('p'),
      });
    }
    return map;
  }, [legalMovesForSelected]);

  const checkSquare = useMemo(() => findCheckedKingSquare(fen), [fen]);

  const highlightMap = useMemo(() => {
    const map = new Map<string, SquareHighlight>();
    for (const h of highlights) map.set(h.square, h);
    return map;
  }, [highlights]);

  const effectiveBlindfold: BlindfoldLevel = peekActive ? 'normal' : blindfold;
  const boardHidden = effectiveBlindfold === 'board-hidden';
  const piecesHidden = effectiveBlindfold === 'hidden';
  const piecesFaded = effectiveBlindfold === 'faded';

  const handleSquareClick = (sq: Square) => {
    if (!interactive || !onMove || promotionPending) return;

    // If clicking a legal target of the currently selected piece
    const targetInfo = legalTargets.get(sq);
    if (selectedSquare && targetInfo) {
      if (targetInfo.isPromotion) {
        const piece = chessInstance.get(selectedSquare);
        setPromotionPending({ from: selectedSquare, to: sq, color: piece?.color || 'w' });
        return;
      }
      onMove(selectedSquare, sq);
      setSelectedSquare(null);
      return;
    }

    const piece = chessInstance.get(sq);
    if (piece && piece.color === chessInstance.turn()) {
      if (selectedSquare === sq) {
        setSelectedSquare(null);
      } else {
        setSelectedSquare(sq);
      }
    } else {
      setSelectedSquare(null);
    }
  };

  const handlePromotionChoice = (promo: 'q' | 'r' | 'b' | 'n') => {
    if (!promotionPending || !onMove) return;
    onMove(promotionPending.from, promotionPending.to, promo);
    setPromotionPending(null);
    setSelectedSquare(null);
  };

  const orderedRanks = orientation === 'white' ? RANKS : [...RANKS].reverse();
  const orderedFiles = orientation === 'white' ? FILES : [...FILES].reverse();

  return (
    <div
      className={`relative aspect-square w-full overflow-hidden select-none ${
        mini ? 'rounded-md' : 'rounded-lg shadow-[0_14px_38px_rgba(0,0,0,0.45)]'
      } ${className}`}
      role="region"
      aria-label={ariaLabel}
    >
      {/* Hidden Board Mode (Level 3 Blindfold) */}
      {boardHidden ? (
        <div className="w-full h-full bg-[#15181E] border border-[#2A303B] rounded-lg flex flex-col items-center justify-center p-6 text-center gap-3">
          <div className="w-12 h-12 rounded-full border border-[#343B48] bg-[#1C2027] flex items-center justify-center text-emerald-400 font-mono text-sm font-semibold">
            8×8
          </div>
          <p className="text-sm font-medium text-[#E5E7EB]">Board Hidden — Visualize in Your Mind</p>
          <p className="text-xs text-[#9CA3AF] max-w-[260px]">
            Type your next move in standard notation (like <span className="font-mono text-emerald-300">Nf6</span> or{' '}
            <span className="font-mono text-emerald-300">e5</span>), or hold Peek to check the position.
          </p>
        </div>
      ) : (
        <>
          {/* 8x8 Square Grid */}
          <div className="grid grid-cols-8 grid-rows-8 w-full h-full">
            {orderedRanks.map((rank, rIdx) =>
              orderedFiles.map((file, cIdx) => {
                const sq = `${file}${rank}` as Square;
                const fileIndex = file.charCodeAt(0) - 97;
                const rankIndex = parseInt(rank, 10) - 1;
                const isLight = (fileIndex + rankIndex) % 2 === 1;
                const isLastMove = lastMove && (lastMove.from === sq || lastMove.to === sq);
                const isSelected = selectedSquare === sq;
                const isCheck = checkSquare === sq;
                const isPinged = pingSquares.includes(sq);
                const highlight = highlightMap.get(sq);
                const legalInfo = legalTargets.get(sq);

                let bgColor = isLight ? palette.light : palette.dark;
                if (isLastMove) {
                  bgColor = isLight ? palette.lastMoveLight : palette.lastMoveDark;
                }
                if (isSelected) {
                  bgColor = palette.selected;
                }

                const coordColor = isLight ? palette.dark : palette.light;

                return (
                  <button
                    key={sq}
                    type="button"
                    onClick={() => handleSquareClick(sq)}
                    disabled={!interactive}
                    aria-label={`Square ${sq}`}
                    style={{ backgroundColor: bgColor }}
                    className={`relative w-full h-full p-0 border-0 focus:outline-none ${
                      interactive ? 'cursor-pointer' : 'cursor-default'
                    }`}
                  >
                    {/* Check radial highlight */}
                    {isCheck && (
                      <div
                        className="absolute inset-0 pointer-events-none"
                        style={{
                          background:
                            'radial-gradient(circle, rgba(239,68,68,0.95) 0%, rgba(220,38,38,0.68) 45%, rgba(220,38,38,0) 78%)',
                        }}
                      />
                    )}

                    {/* Teaching square highlight */}
                    {highlight && (
                      <div
                        className="absolute inset-0 pointer-events-none flex items-start justify-end p-[4%]"
                        style={{ backgroundColor: HIGHLIGHT_COLORS[highlight.color] }}
                      >
                        {highlight.label && !mini && (
                          <span className="text-[9px] sm:text-[10px] font-semibold leading-none px-1 py-0.5 rounded bg-black/70 text-white tracking-tight">
                            {highlight.label}
                          </span>
                        )}
                      </div>
                    )}

                    {/* Helper ping highlight ("Where is my knight?") */}
                    {isPinged && (
                      <div className="absolute inset-0 pointer-events-none border-2 border-emerald-300 bg-emerald-400/35" />
                    )}

                    {/* Legal move indicator */}
                    {legalInfo && !legalInfo.isCapture && (
                      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                        <div className="w-[28%] h-[28%] rounded-full bg-black/22" />
                      </div>
                    )}
                    {legalInfo && legalInfo.isCapture && (
                      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                        <div className="w-[84%] h-[84%] rounded-full border-[5px] sm:border-[6px] border-black/24" />
                      </div>
                    )}

                    {/* Coordinates */}
                    {showCoordinates && !mini && cIdx === 0 && (
                      <span
                        style={{ color: coordColor }}
                        className="absolute top-[3%] left-[5%] text-[10px] sm:text-[11px] font-bold leading-none pointer-events-none opacity-90"
                      >
                        {rank}
                      </span>
                    )}
                    {showCoordinates && !mini && rIdx === 7 && (
                      <span
                        style={{ color: coordColor }}
                        className="absolute bottom-[3%] right-[6%] text-[10px] sm:text-[11px] font-bold leading-none pointer-events-none opacity-90"
                      >
                        {file}
                      </span>
                    )}
                  </button>
                );
              })
            )}
          </div>

          {/* Captured pieces fade-out layer */}
          {!mini && !piecesHidden && (
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
              {exitingPieces.map((p) => {
                const { col, row } = squareToCoords(p.square, orientation);
                return (
                  <div
                    key={p.exitKey}
                    className="absolute top-0 left-0 w-[12.5%] h-[12.5%] p-[0.5%] chess-piece-captured"
                    style={
                      {
                        '--tx': `${col * 100}%`,
                        '--ty': `${row * 100}%`,
                      } as React.CSSProperties
                    }
                  >
                    <ChessPiece code={p.code} />
                  </div>
                );
              })}
            </div>
          )}

          {/* Active sliding pieces layer */}
          {!piecesHidden && (
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
              {pieces.map((p) => {
                const { col, row } = squareToCoords(p.square, orientation);
                return (
                  <div
                    key={p.id}
                    className={`absolute top-0 left-0 w-[12.5%] h-[12.5%] p-[0.6%] ${
                      mini ? '' : 'chess-piece-slide'
                    }`}
                    style={{
                      transform: `translate3d(${col * 100}%, ${row * 100}%, 0)`,
                      opacity: piecesFaded ? 0.28 : 1,
                    }}
                  >
                    <ChessPiece code={p.code} />
                  </div>
                );
              })}
            </div>
          )}

          {/* Subtle blindfold notice overlay when pieces are hidden */}
          {piecesHidden && !mini && (
            <div className="absolute bottom-2 left-2 pointer-events-none bg-black/75 text-[#E5E7EB] text-[11px] font-medium px-2 py-1 rounded">
              Pieces hidden — hold Peek to view
            </div>
          )}

          {/* SVG Arrow Overlay Layer */}
          {arrows.length > 0 && !mini && (
            <svg
              viewBox="0 0 800 800"
              className="absolute inset-0 w-full h-full pointer-events-none"
              aria-hidden="true"
            >
              {arrows.map((arrow, idx) => {
                const from = squareToCoords(arrow.from, orientation);
                const to = squareToCoords(arrow.to, orientation);
                const x1 = from.col * 100 + 50;
                const y1 = from.row * 100 + 50;
                const x2 = to.col * 100 + 50;
                const y2 = to.row * 100 + 50;
                const dx = x2 - x1;
                const dy = y2 - y1;
                const len = Math.hypot(dx, dy);
                if (len < 1) return null;
                const ux = dx / len;
                const uy = dy / len;
                const headLen = 36;
                const headWidth = 22;
                const startOffset = 20;
                const lineEndX = x2 - ux * (headLen - 6);
                const lineEndY = y2 - uy * (headLen - 6);
                const baseLeftX = x2 - ux * headLen - uy * headWidth;
                const baseLeftY = y2 - uy * headLen + ux * headWidth;
                const baseRightX = x2 - ux * headLen + uy * headWidth;
                const baseRightY = y2 - uy * headLen - ux * headWidth;
                const color = ARROW_COLORS[arrow.color];

                return (
                  <g key={`${arrow.from}-${arrow.to}-${idx}`}>
                    <line
                      x1={x1 + ux * startOffset}
                      y1={y1 + uy * startOffset}
                      x2={lineEndX}
                      y2={lineEndY}
                      stroke={color}
                      strokeWidth="16"
                      strokeLinecap="round"
                    />
                    <polygon
                      points={`${x2},${y2} ${baseLeftX},${baseLeftY} ${baseRightX},${baseRightY}`}
                      fill={color}
                    />
                  </g>
                );
              })}
            </svg>
          )}

          {/* Pawn Promotion Picker */}
          {promotionPending && (
            <div className="absolute inset-0 bg-black/60 flex items-center justify-center p-4 z-20">
              <div className="bg-[#181C23] border border-[#2D3440] rounded-lg p-3 shadow-2xl">
                <p className="text-xs font-medium text-[#D1D5DB] mb-2 text-center">Promote pawn</p>
                <div className="flex items-center gap-2">
                  {(['q', 'r', 'b', 'n'] as const).map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => handlePromotionChoice(p)}
                      className="w-12 h-12 rounded bg-[#232832] hover:bg-[#2F3745] border border-[#323A48] p-1 transition-colors"
                      aria-label={`Promote to ${p}`}
                    >
                      <ChessPiece code={`${promotionPending.color}${p}` as PieceCode} />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};
