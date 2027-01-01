import { Chess, type Square } from 'chess.js';
import { playChessSound } from './sounds';

export interface ReplayFrame {
  ply: number;
  fen: string;
  san: string | null;
  lastMove: { from: string; to: string } | null;
  flags: string;
  inCheck: boolean;
}

export function buildReplayFrames(moves: string[]): ReplayFrame[] {
  const chess = new Chess();
  const frames: ReplayFrame[] = [
    {
      ply: 0,
      fen: chess.fen(),
      san: null,
      lastMove: null,
      flags: '',
      inCheck: false,
    },
  ];

  for (let i = 0; i < moves.length; i++) {
    try {
      const res = chess.move(moves[i]);
      if (!res) break;
      frames.push({
        ply: i + 1,
        fen: chess.fen(),
        san: res.san,
        lastMove: { from: res.from, to: res.to },
        flags: res.flags,
        inCheck: chess.inCheck(),
      });
    } catch {
      break;
    }
  }
  return frames;
}

export function triggerMoveSound(frame: ReplayFrame | undefined, soundEnabled: boolean): void {
  if (!frame || !frame.san) return;
  if (frame.inCheck) {
    playChessSound('check', soundEnabled);
  } else if (frame.flags.includes('k') || frame.flags.includes('q')) {
    playChessSound('castle', soundEnabled);
  } else if (frame.flags.includes('c') || frame.flags.includes('e')) {
    playChessSound('capture', soundEnabled);
  } else {
    playChessSound('move', soundEnabled);
  }
}

export function findSquaresForPiece(
  fen: string,
  color: 'w' | 'b',
  pieceType: 'p' | 'n' | 'b' | 'r' | 'q' | 'k'
): Square[] {
  const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
  const ranks = ['8', '7', '6', '5', '4', '3', '2', '1'];
  const out: Square[] = [];
  try {
    const chess = new Chess(fen);
    const board = chess.board();
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const cell = board[r][c];
        if (cell && cell.color === color && cell.type === pieceType) {
          out.push(`${files[c]}${ranks[r]}` as Square);
        }
      }
    }
  } catch {
    return [];
  }
  return out;
}

export function formatPlyMoveLabel(ply: number, san: string | null): string {
  if (ply === 0 || !san) return 'Start';
  const moveNum = Math.ceil(ply / 2);
  return ply % 2 === 1 ? `${moveNum}.${san}` : `${moveNum}...${san}`;
}
