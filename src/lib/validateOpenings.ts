import { Chess } from 'chess.js';
import type { OpeningsCatalog } from '../types/opening';

export interface ValidationIssue {
  openingId: string;
  section: string;
  move: string;
  ply: number;
  message: string;
}

export interface ValidationReport {
  valid: boolean;
  checkedLines: number;
  checkedMoves: number;
  issues: ValidationIssue[];
}

function replayMoves(
  openingId: string,
  section: string,
  moves: string[],
  issues: ValidationIssue[]
): number {
  const chess = new Chess();
  let count = 0;
  for (let i = 0; i < moves.length; i++) {
    const san = moves[i];
    try {
      const res = chess.move(san);
      if (!res) {
        const message = `[Opening Arsenal] Illegal move in "${openingId}" → ${section} at ply ${i + 1}: "${san}" (FEN: ${chess.fen()})`;
        console.error(message);
        issues.push({ openingId, section, move: san, ply: i + 1, message });
        break;
      }
      count++;
    } catch {
      const message = `[Opening Arsenal] Invalid SAN in "${openingId}" → ${section} at ply ${i + 1}: "${san}" (FEN: ${chess.fen()})`;
      console.error(message);
      issues.push({ openingId, section, move: san, ply: i + 1, message });
      break;
    }
  }
  return count;
}

export function validateOpeningsCatalog(catalog: OpeningsCatalog): ValidationReport {
  const issues: ValidationIssue[] = [];
  let checkedLines = 0;
  let checkedMoves = 0;

  for (const opening of catalog.openings) {
    // Validate preview FEN
    try {
      new Chess(opening.previewFen);
    } catch {
      const message = `[Opening Arsenal] Invalid previewFen in "${opening.id}": ${opening.previewFen}`;
      console.error(message);
      issues.push({ openingId: opening.id, section: 'previewFen', move: opening.previewFen, ply: 0, message });
    }

    if (opening.mainLine) {
      checkedLines++;
      checkedMoves += replayMoves(
        opening.id,
        'mainLine',
        opening.mainLine.moves.map((m) => m.san),
        issues
      );
    }

    if (opening.plan?.structureFen) {
      try {
        new Chess(opening.plan.structureFen);
      } catch {
        const message = `[Opening Arsenal] Invalid structureFen in "${opening.id}": ${opening.plan.structureFen}`;
        console.error(message);
        issues.push({ openingId: opening.id, section: 'plan.structureFen', move: opening.plan.structureFen, ply: 0, message });
      }
    }

    if (opening.branchBaseMoves && opening.branches) {
      for (const branch of opening.branches) {
        checkedLines++;
        checkedMoves += replayMoves(
          opening.id,
          `branch:${branch.id}`,
          [...opening.branchBaseMoves, branch.opponentMove, ...branch.replyMoves],
          issues
        );
      }
    }

    if (opening.traps) {
      for (const trap of opening.traps) {
        checkedLines++;
        checkedMoves += replayMoves(
          opening.id,
          `trap:${trap.id}`,
          trap.moves.map((m) => m.san),
          issues
        );
      }
    }

    if (opening.puzzles) {
      for (const puzzle of opening.puzzles) {
        checkedLines++;
        checkedMoves += replayMoves(
          opening.id,
          `puzzle:${puzzle.id}`,
          [...puzzle.setupMoves, puzzle.solutionSan],
          issues
        );
        if (puzzle.altSolutionsSan) {
          for (const altSan of puzzle.altSolutionsSan) {
            checkedLines++;
            checkedMoves += replayMoves(
              opening.id,
              `puzzle:${puzzle.id}:alt:${altSan}`,
              [...puzzle.setupMoves, altSan],
              issues
            );
          }
        }
      }
    }

    if (opening.commonMistakes) {
      for (const mistake of opening.commonMistakes) {
        checkedLines++;
        checkedMoves += replayMoves(
          opening.id,
          `mistake:${mistake.id}`,
          [...mistake.demoSetupMoves, mistake.mistakeMove, mistake.punishmentMove],
          issues
        );
      }
    }

    if (opening.quiz) {
      for (const q of opening.quiz) {
        checkedLines++;
        const seq = q.highlightMove ? [...q.setupMoves, q.highlightMove] : q.setupMoves;
        checkedMoves += replayMoves(opening.id, `quiz:${q.id}`, seq, issues);
      }
    }

    if (opening.modelGame?.pgn) {
      checkedLines++;
      try {
        const chess = new Chess();
        chess.loadPgn(opening.modelGame.pgn);
        checkedMoves += chess.history().length;
      } catch {
        const message = `[Opening Arsenal] Invalid PGN in "${opening.id}" → modelGame`;
        console.error(message);
        issues.push({ openingId: opening.id, section: 'modelGame', move: 'PGN', ply: 0, message });
      }
    }
  }

  return {
    valid: issues.length === 0,
    checkedLines,
    checkedMoves,
    issues,
  };
}
