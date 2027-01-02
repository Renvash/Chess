export type PieceColor = 'w' | 'b';
export type PlayerSide = 'white' | 'black';

export interface BoardArrow {
  from: string;
  to: string;
  color: 'green' | 'amber' | 'red' | 'blue';
}

export interface SquareHighlight {
  square: string;
  color: 'green' | 'amber' | 'red' | 'blue';
  label?: string;
}

export interface AnnotatedMove {
  san: string;
  comment: string;
  ideaTag?: string;
  phase?: string;
  arrows?: BoardArrow[];
  highlights?: SquareHighlight[];
}

export interface ResponseBranch {
  id: string;
  opponentMove: string;
  opponentMoveLabel: string;
  setupLabel: string;
  replyMoves: string[];
  ruleOfThumb: string;
  explanation: string;
  difficulty: 'Core' | 'Solid' | 'Advanced';
  advancedNote?: string;
  arrows?: BoardArrow[];
  highlights?: SquareHighlight[];
}

export interface TrapLesson {
  id: string;
  title: string;
  subtitle: string;
  difficulty: 'Core' | 'Advanced';
  setupSummary: string;
  moves: AnnotatedMove[];
  takeaway: string;
}

export interface TacticPuzzle {
  id: string;
  title: string;
  prompt: string;
  hint: string;
  setupMoves: string[];
  solutionSan: string;
  altSolutionsSan?: string[];
  sideToMove: PieceColor;
  explanation: string;
  wrongMoveFeedback: string;
  arrowsOnSolve?: BoardArrow[];
}

export interface CommonMistake {
  id: string;
  title: string;
  badHabit: string;
  whyItHurts: string;
  fixInstead: string;
  demoSetupMoves: string[];
  mistakeMove: string;
  punishmentMove: string;
  arrows?: BoardArrow[];
}

export interface QuizQuestion {
  id: string;
  type: 'idea' | 'plan';
  question: string;
  setupMoves: string[];
  highlightMove?: string;
  options: {
    label: string;
    detail: string;
    isCorrect: boolean;
  }[];
  explanation: string;
}

export interface PlanGuide {
  summary: string;
  structureFen: string;
  pawnStructureTitle: string;
  pawnStructurePoints: string[];
  piecePlacement: {
    piece: string;
    square: string;
    reason: string;
  }[];
  pawnBreaks: {
    move: string;
    side: 'black' | 'white';
    goal: string;
    arrows: BoardArrow[];
  }[];
  blackWants: string[];
  whiteWants: string[];
  arrows: BoardArrow[];
  highlights: SquareHighlight[];
}

export interface OpeningData {
  id: string;
  name: string;
  eco: string;
  side: PlayerSide;
  risk: 1 | 2 | 3 | 4 | 5;
  aggression: 'Balanced' | 'Aggressive' | 'Razor-Sharp';
  unlocked: boolean;
  tagline: string;
  previewFen: string;
  lichessNote?: string;
  planReminder?: string[];
  bigIdea?: {
    paragraphs: string[];
    famousPlayers: string[];
    reward: string;
    cost: string;
    analogy: string;
  };
  mainLine?: {
    title: string;
    subtitle: string;
    raceNote: string;
    phases: { id: string; label: string; startPly: number; endPly: number }[];
    moves: AnnotatedMove[];
  };
  plan?: PlanGuide;
  branchBaseMoves?: string[];
  branches?: ResponseBranch[];
  traps?: TrapLesson[];
  puzzles?: TacticPuzzle[];
  commonMistakes?: CommonMistake[];
  quiz?: QuizQuestion[];
  modelGame?: {
    title: string;
    pgn: string | null;
    placeholderNote: string;
    suggestedGames: {
      players: string;
      event: string;
      theme: string;
    }[];
  };
}

export interface OpeningsCatalog {
  version: string;
  openings: OpeningData[];
}
