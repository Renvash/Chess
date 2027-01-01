# Opening Arsenal — Full Source Bundle for Code Review

Please review this React + TypeScript + Tailwind v4 + chess.js application.

## Automated Validation Summary
- Build status: Passing (vite build)
- Type check: Passing (tsc --noEmit)
- chess.js catalog check: VALID (19 lines, 335 moves, 0 issues)

## Included Files
- `package.json`
- `metadata.json`
- `index.html`
- `tsconfig.json`
- `vite.config.ts`
- `src/index.css`
- `src/main.tsx`
- `src/App.tsx`
- `src/types/opening.ts`
- `src/lib/sounds.ts`
- `src/lib/chessHelpers.ts`
- `src/lib/validateOpenings.ts`
- `src/components/ChessPieces.tsx`
- `src/components/ChessBoard.tsx`
- `src/components/FlameRating.tsx`
- `src/components/PlaybackBar.tsx`
- `src/components/LibraryView.tsx`
- `src/components/LessonTabs.tsx`
- `src/components/PracticeView.tsx`
- `src/data/openings.json`

---

## File: `package.json`

```json
{
  "name": "react-example",
  "private": true,
  "version": "0.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite --port=3000 --host=0.0.0.0",
    "build": "vite build",
    "preview": "vite preview",
    "clean": "rm -rf dist server.js",
    "lint": "tsc --noEmit"
  },
  "dependencies": {
    "@google/genai": "^2.4.0",
    "@tailwindcss/vite": "^4.3.3",
    "@vitejs/plugin-react": "^6.1.1",
    "chess.js": "^1.4.0",
    "dotenv": "^17.2.3",
    "express": "^4.21.2",
    "lucide-react": "^0.546.0",
    "react": "^19.0.1",
    "react-dom": "^19.0.1",
    "vite": "^8.3.0"
  },
  "devDependencies": {
    "@types/node": "^22.14.0",
    "@types/react": "^19.3.0",
    "@types/react-dom": "^19.3.0",
    "autoprefixer": "^10.4.21",
    "esbuild": "^0.25.0",
    "tailwindcss": "^4.3.3",
    "tsx": "^4.21.0",
    "typescript": "^7.0.2",
    "@types/express": "^4.17.21"
  }
}
```

## File: `metadata.json`

```json
{
  "name": "Opening Arsenal",
  "description": "Interactive grandmaster chess opening trainer focused on ideas, plans, traps, and active practice. Starting with the Sicilian Najdorf.",
  "requestFramePermissions": [],
  "majorCapabilities": []
}
```

## File: `index.html`

```html
<!doctype html>
<html lang="en" class="dark">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Opening Arsenal — Aggressive Chess Opening Trainer</title>
    <meta
      name="description"
      content="Learn aggressive, grandmaster-level chess openings through ideas, plans, and traps. Interactive board with animated step-through, branching responses, quizzes, and blindfold training."
    />
    <meta property="og:title" content="Opening Arsenal — Aggressive Chess Opening Trainer" />
    <meta
      property="og:description"
      content="Learn aggressive, grandmaster-level chess openings through ideas, plans, and traps."
    />
    <meta property="og:type" content="website" />
    <meta name="twitter:card" content="summary_large_image" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700;1,9..40,400&family=IBM+Plex+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap"
      rel="stylesheet"
    />
  </head>
  <body class="bg-[#0E1013] text-[#F3F4F6] antialiased selection:bg-emerald-500/30 selection:text-emerald-200">
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

## File: `tsconfig.json`

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "experimentalDecorators": true,
    "useDefineForClassFields": false,
    "module": "ESNext",
    "types": ["vite/client"],
    "lib": [
      "ES2022",
      "DOM",
      "DOM.Iterable"
    ],
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "isolatedModules": true,
    "moduleDetection": "force",
    "allowJs": true,
    "jsx": "react-jsx",
    "paths": {
      "@/*": [
        "./*"
      ]
    },
    "allowImportingTsExtensions": true,
    "noEmit": true
  },
  "exclude": ["dist"]
}
```

## File: `vite.config.ts`

```ts
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    // Pre-bundle pre-installed React hook libraries at boot so lazy discovery
    // with HMR disabled cannot split React across mismatched .vite/deps hashes.
    optimizeDeps: {
      include: ['react', 'react-dom', 'react-dom/client', 'lucide-react'],
    },
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
```

## File: `src/index.css`

```css
@import "tailwindcss";
@custom-variant dark (&:where(.dark, .dark *));

@theme {
  --font-display: "Plus Jakarta Sans", system-ui, sans-serif;
  --font-sans: "DM Sans", system-ui, sans-serif;
  --font-mono: "IBM Plex Mono", ui-monospace, monospace;
}

@layer base {
  html {
    background-color: #0e1013;
    color: #f3f4f6;
    font-family: var(--font-sans);
    scroll-behavior: smooth;
  }

  h1,
  h2,
  h3,
  h4 {
    font-family: var(--font-display);
  }
}

.tabular-nums {
  font-variant-numeric: tabular-nums;
}

/* Smooth chess piece sliding transition (~250ms) */
.chess-piece-slide {
  transition: transform 250ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms ease;
  will-change: transform, opacity;
}

/* Captured piece fade-out animation */
@keyframes capture-fade {
  0% {
    opacity: 1;
    transform: translate3d(var(--tx), var(--ty), 0) scale(1);
  }
  100% {
    opacity: 0;
    transform: translate3d(var(--tx), var(--ty), 0) scale(0.72);
  }
}

.chess-piece-captured {
  animation: capture-fade 250ms cubic-bezier(0.4, 0, 1, 1) forwards;
  pointer-events: none;
}

/* Respect reduced motion preferences */
@media (prefers-reduced-motion: reduce) {
  .chess-piece-slide {
    transition: none;
  }
  .chess-piece-captured {
    animation: none;
    opacity: 0;
  }
}

/* Clean custom scrollbars for dark dashboard */
::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}

::-webkit-scrollbar-track {
  background: transparent;
}

::-webkit-scrollbar-thumb {
  background: #2b313c;
  border-radius: 3px;
}

::-webkit-scrollbar-thumb:hover {
  background: #3d4554;
}
```

## File: `src/main.tsx`

```tsx
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(<App />);
```

## File: `src/App.tsx`

```tsx
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle2, ExternalLink } from 'lucide-react';
import rawCatalog from './data/openings.json';
import type { OpeningData, OpeningsCatalog } from './types/opening';
import { validateOpeningsCatalog } from './lib/validateOpenings';
import { LibraryView } from './components/LibraryView';
import {
  BigIdeaTab,
  BranchesTab,
  MainLineTab,
  MistakesTab,
  ModelGameTab,
  PlanTab,
  TrapsTab,
} from './components/LessonTabs';
import { PracticeView } from './components/PracticeView';
import { FlameRating } from './components/FlameRating';
import type { BoardTheme } from './components/ChessBoard';

type AppRoute = 'library' | 'lesson' | 'practice';
type LessonTab =
  | 'big-idea'
  | 'main-line'
  | 'plan'
  | 'branches'
  | 'traps'
  | 'mistakes'
  | 'model-game';

const LESSON_TABS: { id: LessonTab; label: string; progressKey: string }[] = [
  { id: 'big-idea', label: 'The Big Idea', progressKey: 'tab-big-idea' },
  { id: 'main-line', label: 'Main Line', progressKey: 'tab-main-line' },
  { id: 'plan', label: 'The Plan', progressKey: 'tab-plan' },
  { id: 'branches', label: 'If They Play...', progressKey: 'tab-branches' },
  { id: 'traps', label: 'Traps & Tactics', progressKey: 'tab-traps' },
  { id: 'mistakes', label: 'Common Mistakes', progressKey: 'tab-mistakes' },
  { id: 'model-game', label: 'Model Game', progressKey: 'tab-model-game' },
];

const ALL_MASTERY_KEYS = [
  'tab-big-idea',
  'tab-main-line',
  'tab-plan',
  'tab-branches',
  'tab-traps',
  'tab-mistakes',
  'tab-model-game',
  'practice-guided',
  'practice-simulator',
  'practice-quiz',
  'practice-blindfold',
];

const STORAGE_KEY = 'opening-arsenal-progress-v1';

function readSavedProgress(): Record<string, string[]> {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function saveProgress(data: Record<string, string[]>): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Fallback cleanly to in-memory state if localStorage is restricted
  }
}

export default function App() {
  const catalog = rawCatalog as OpeningsCatalog;

  // Validate every single SAN line in openings.json at app load
  useEffect(() => {
    const report = validateOpeningsCatalog(catalog);
    if (!report.valid) {
      console.error(
        `[Opening Arsenal] Validation found ${report.issues.length} illegal move issue(s).`,
        report.issues
      );
    }
  }, [catalog]);

  const [route, setRoute] = useState<AppRoute>('library');
  const [selectedOpeningId, setSelectedOpeningId] = useState<string>(
    catalog.openings.find((o) => o.unlocked)?.id ?? catalog.openings[0].id
  );
  const [activeTab, setActiveTab] = useState<LessonTab>('big-idea');
  const [boardTheme, setBoardTheme] = useState<BoardTheme>('green');
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [progressByOpening, setProgressByOpening] = useState<Record<string, string[]>>(() =>
    readSavedProgress()
  );

  const opening: OpeningData = useMemo(
    () => catalog.openings.find((o) => o.id === selectedOpeningId) ?? catalog.openings[0],
    [catalog.openings, selectedOpeningId]
  );

  const markProgress = useCallback(
    (key: string) => {
      setProgressByOpening((prev) => {
        const existing = prev[selectedOpeningId] ?? [];
        if (existing.includes(key)) return prev;
        const updated = {
          ...prev,
          [selectedOpeningId]: [...existing, key],
        };
        saveProgress(updated);
        return updated;
      });
    },
    [selectedOpeningId]
  );

  const masteryByOpening = useMemo(() => {
    const out: Record<string, number> = {};
    for (const op of catalog.openings) {
      const done = progressByOpening[op.id]?.length ?? 0;
      out[op.id] = Math.round((done / ALL_MASTERY_KEYS.length) * 100);
    }
    return out;
  }, [catalog.openings, progressByOpening]);

  const activeProgressKeys = progressByOpening[opening.id] ?? [];
  const activeMastery = masteryByOpening[opening.id] ?? 0;

  const openLesson = (id: string) => {
    setSelectedOpeningId(id);
    setRoute('lesson');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openPractice = (id?: string) => {
    if (id) setSelectedOpeningId(id);
    setRoute('practice');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleTheme = () => setBoardTheme((t) => (t === 'green' ? 'brown' : 'green'));
  const toggleSound = () => setSoundEnabled((s) => !s);

  return (
    <div className="min-h-screen flex flex-col bg-[#0E1013] text-[#F3F4F6]">
      {/* Clean 3-zone Top Bar */}
      <header className="sticky top-0 z-30 bg-[#0E1013]/92 backdrop-blur-md border-b border-[#1E232C]">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 h-15 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => setRoute('library')}
            className="font-display text-lg font-bold tracking-tight text-white hover:text-emerald-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Opening Arsenal
          </button>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
            <button
              type="button"
              onClick={() => setRoute('library')}
              className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                route === 'library' ? 'text-white' : 'text-[#8D95A5] hover:text-white'
              }`}
            >
              Library
            </button>
            <button
              type="button"
              onClick={() => setRoute('lesson')}
              className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                route === 'lesson' ? 'text-white' : 'text-[#8D95A5] hover:text-white'
              }`}
            >
              Najdorf Lesson
            </button>
            <button
              type="button"
              onClick={() => setRoute('practice')}
              className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                route === 'practice' ? 'text-white' : 'text-[#8D95A5] hover:text-white'
              }`}
            >
              Practice
            </button>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => openPractice()}
              className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Start Practice
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {route === 'library' ? (
          <LibraryView
            openings={catalog.openings}
            boardTheme={boardTheme}
            masteryByOpening={masteryByOpening}
            onSelectOpening={openLesson}
            onStartPractice={openPractice}
          />
        ) : (
          <div className="max-w-[1380px] mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
            {/* Opening Workspace Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#1E232C] pb-5">
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => setRoute('library')}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#8D95A5] hover:text-white transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Back to Library
                </button>
                <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                  {opening.name}
                </h1>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#9CA3AF]">
                  <span className="font-mono">{opening.eco}</span>
                  <span aria-hidden="true">·</span>
                  <span>Play {opening.side === 'black' ? 'Black' : 'White'} vs 1.e4</span>
                  <span aria-hidden="true">·</span>
                  <FlameRating risk={opening.risk} />
                </div>
              </div>

              {/* Lesson vs Practice switcher (for mobile & quick switch) */}
              <div className="flex items-center gap-1 p-1 bg-[#14171D] border border-[#242934] rounded-lg self-start md:self-auto">
                <button
                  type="button"
                  onClick={() => setRoute('lesson')}
                  className={`px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    route === 'lesson' ? 'bg-[#262C37] text-white' : 'text-[#9CA3AF] hover:text-white'
                  }`}
                >
                  7-Part Lesson
                </button>
                <button
                  type="button"
                  onClick={() => setRoute('practice')}
                  className={`px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    route === 'practice' ? 'bg-[#262C37] text-white' : 'text-[#9CA3AF] hover:text-white'
                  }`}
                >
                  Practice Modes
                </button>
              </div>
            </div>

            {/* 7 Lesson Tabs (only shown in Lesson route) */}
            {route === 'lesson' && (
              <div className="overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0 pb-1">
                <div className="inline-flex items-center gap-1 p-1 bg-[#14171D] border border-[#242934] rounded-lg min-w-max">
                  {LESSON_TABS.map((tab, idx) => {
                    const isActive = activeTab === tab.id;
                    const done = activeProgressKeys.includes(tab.progressKey);
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setActiveTab(tab.id)}
                        className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                          isActive
                            ? 'bg-[#262C37] text-white'
                            : 'text-[#9CA3AF] hover:text-white'
                        }`}
                      >
                        <span className="font-mono text-[11px] opacity-60">{idx + 1}.</span>
                        <span>{tab.label}</span>
                        {done && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Main 2-column Workspace + Persistent "Plan Reminder" Sidebar */}
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
              <div className="xl:col-span-9 min-w-0">
                {route === 'lesson' ? (
                  <>
                    {activeTab === 'big-idea' && (
                      <BigIdeaTab
                        opening={opening}
                        boardTheme={boardTheme}
                        onMarkProgress={markProgress}
                        onGoMainLine={() => setActiveTab('main-line')}
                      />
                    )}
                    {activeTab === 'main-line' && (
                      <MainLineTab
                        opening={opening}
                        boardTheme={boardTheme}
                        onToggleTheme={toggleTheme}
                        soundEnabled={soundEnabled}
                        onToggleSound={toggleSound}
                        onMarkProgress={markProgress}
                      />
                    )}
                    {activeTab === 'plan' && (
                      <PlanTab
                        opening={opening}
                        boardTheme={boardTheme}
                        onMarkProgress={markProgress}
                      />
                    )}
                    {activeTab === 'branches' && (
                      <BranchesTab
                        opening={opening}
                        boardTheme={boardTheme}
                        onToggleTheme={toggleTheme}
                        soundEnabled={soundEnabled}
                        onToggleSound={toggleSound}
                        onMarkProgress={markProgress}
                      />
                    )}
                    {activeTab === 'traps' && (
                      <TrapsTab
                        opening={opening}
                        boardTheme={boardTheme}
                        onToggleTheme={toggleTheme}
                        soundEnabled={soundEnabled}
                        onToggleSound={toggleSound}
                        onMarkProgress={markProgress}
                      />
                    )}
                    {activeTab === 'mistakes' && (
                      <MistakesTab
                        opening={opening}
                        boardTheme={boardTheme}
                        soundEnabled={soundEnabled}
                        onMarkProgress={markProgress}
                      />
                    )}
                    {activeTab === 'model-game' && (
                      <ModelGameTab
                        opening={opening}
                        boardTheme={boardTheme}
                        onToggleTheme={toggleTheme}
                        soundEnabled={soundEnabled}
                        onToggleSound={toggleSound}
                        onMarkProgress={markProgress}
                      />
                    )}
                  </>
                ) : (
                  <PracticeView
                    opening={opening}
                    boardTheme={boardTheme}
                    onToggleTheme={toggleTheme}
                    soundEnabled={soundEnabled}
                    onToggleSound={toggleSound}
                    onMarkProgress={markProgress}
                  />
                )}
              </div>

              {/* Persistent "Plan Reminder" Sidebar */}
              <aside className="xl:col-span-3 xl:sticky xl:top-20 space-y-4">
                <div className="bg-[#14171D] border border-[#242934] rounded-xl p-5 space-y-4">
                  <div className="space-y-1">
                    <h2 className="text-sm font-bold text-white">Plan Reminder</h2>
                    <p className="text-xs text-[#8D95A5]">
                      3 ideas to keep in mind every game
                    </p>
                  </div>

                  <ol className="space-y-3 text-xs text-[#D1D5DB] leading-relaxed">
                    {(opening.planReminder ?? []).map((idea, idx) => (
                      <li key={idx} className="flex gap-2.5">
                        <span className="font-mono text-emerald-400 font-semibold shrink-0 tabular-nums">
                          {idx + 1}.
                        </span>
                        <span>{idea}</span>
                      </li>
                    ))}
                  </ol>

                  <div className="pt-3 border-t border-[#222730] space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[#9CA3AF]">Najdorf Mastery</span>
                      <span className="font-mono text-emerald-400 tabular-nums">
                        {activeMastery}%
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-[#222730] overflow-hidden">
                      <div
                        className="h-full bg-emerald-500 transition-all duration-300"
                        style={{ width: `${activeMastery}%` }}
                      />
                    </div>
                    <p className="text-[11px] text-[#6B7280] tabular-nums">
                      {activeProgressKeys.length} of {ALL_MASTERY_KEYS.length} sections completed
                    </p>
                  </div>
                </div>

                {opening.lichessNote && (
                  <div className="bg-[#14171D] border border-[#222730] rounded-xl p-4 space-y-1.5">
                    <p className="text-xs text-[#9CA3AF] leading-relaxed">{opening.lichessNote}</p>
                    <a
                      href="https://lichess.org/analysis"
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-medium text-emerald-400 hover:text-emerald-300"
                    >
                      Lichess Explorer
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                )}
              </aside>
            </div>
          </div>
        )}
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-[#1A1F28] py-5 mt-12">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#6B7280]">
          <span>Opening Arsenal · All lines validated with chess.js</span>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span>Verify deeper theory with the Lichess Opening Explorer.</span>
            <a
              href="/opening-arsenal-review.md"
              download="opening-arsenal-review.md"
              className="text-emerald-400 hover:text-emerald-300 underline underline-offset-2 transition-colors whitespace-nowrap"
            >
              Download source for review
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
```

## File: `src/types/opening.ts`

```ts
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
```

## File: `src/lib/sounds.ts`

```ts
// Synthesized subtle chess piece sounds using Web Audio API (no external assets)

type SoundKind = 'move' | 'capture' | 'check' | 'castle' | 'success' | 'error';

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    audioCtx = new AudioCtx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playChessSound(kind: SoundKind, enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  const playTone = (
    freq: number,
    endFreq: number,
    duration: number,
    volume: number,
    type: OscillatorType = 'triangle',
    delay = 0
  ) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now + delay);
    osc.frequency.exponentialRampToValueAtTime(Math.max(endFreq, 20), now + delay + duration);

    gain.gain.setValueAtTime(0.001, now + delay);
    gain.gain.linearRampToValueAtTime(volume, now + delay + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, now + delay + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + delay);
    osc.stop(now + delay + duration + 0.01);
  };

  switch (kind) {
    case 'move':
      // Crisp wooden click
      playTone(210, 88, 0.075, 0.14, 'triangle');
      playTone(540, 180, 0.028, 0.05, 'sine');
      break;
    case 'capture':
      // Slightly heavier wooden thud + snap
      playTone(170, 58, 0.11, 0.2, 'sawtooth');
      playTone(420, 130, 0.055, 0.1, 'triangle', 0.015);
      break;
    case 'castle':
      // Double click
      playTone(210, 92, 0.065, 0.12, 'triangle', 0);
      playTone(230, 96, 0.07, 0.13, 'triangle', 0.085);
      break;
    case 'check':
      // Crisp alert ping
      playTone(320, 110, 0.08, 0.14, 'triangle');
      playTone(660, 520, 0.12, 0.09, 'sine', 0.02);
      break;
    case 'success':
      playTone(523.25, 523.25, 0.1, 0.08, 'sine', 0);
      playTone(659.25, 659.25, 0.14, 0.08, 'sine', 0.075);
      break;
    case 'error':
      playTone(220, 165, 0.14, 0.09, 'triangle', 0);
      break;
  }
}
```

## File: `src/lib/chessHelpers.ts`

```ts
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
```

## File: `src/lib/validateOpenings.ts`

```ts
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
```

## File: `src/components/ChessPieces.tsx`

```tsx
import React from 'react';

export type PieceCode = 'wp' | 'wn' | 'wb' | 'wr' | 'wq' | 'wk' | 'bp' | 'bn' | 'bb' | 'br' | 'bq' | 'bk';

interface ChessPieceProps {
  code: PieceCode;
  className?: string;
}

// Clean classic Staunton vector chess pieces (45x45 viewBox)
export const ChessPiece: React.FC<ChessPieceProps> = ({ code, className = 'w-full h-full' }) => {
  const isWhite = code[0] === 'w';
  const fill = isWhite ? '#FFFFFF' : '#1E1E1E';
  const stroke = isWhite ? '#1A1A1A' : '#141414';
  const detail = isWhite ? '#1A1A1A' : '#ECECEC';

  return (
    <svg
      viewBox="0 0 45 45"
      className={`${className} select-none pointer-events-none drop-shadow-[0_1px_1.5px_rgba(0,0,0,0.32)]`}
      aria-hidden="true"
    >
      {code[1] === 'p' && (
        <path
          d="M22.5 9c-2.21 0-4 1.79-4 4 0 .89.29 1.71.78 2.38C17.33 16.5 16 18.59 16 21c0 2.03.94 3.84 2.41 5.03-3 1.06-7.41 5.55-7.41 13.47h23c0-7.92-4.41-12.41-7.41-13.47 1.47-1.19 2.41-3 2.41-5.03 0-2.41-1.33-4.5-3.28-5.62.49-.67.78-1.49.78-2.38 0-2.21-1.79-4-4-4z"
          fill={fill}
          stroke={stroke}
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      )}

      {code[1] === 'r' && (
        <g
          fill={fill}
          stroke={stroke}
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M9 39h27v-3H9v3zM12 36v-4h21v4H12zM11 14V9h4v2h5V9h5v2h5V9h4v5" />
          <path d="M34 14l-3 3H14l-3-3" />
          <path d="M31 17v12.5H14V17" />
          <path d="M31 29.5l1.5 2.5h-20l1.5-2.5" />
          <path d="M11 14h23" fill="none" stroke={detail} strokeWidth={isWhite ? '1.3' : '1.1'} />
          {!isWhite && (
            <>
              <path d="M12 35.5h21M13 31.5h19M14 29.5h17M14 16.5h17" fill="none" stroke={detail} strokeWidth="1" />
            </>
          )}
        </g>
      )}

      {code[1] === 'n' && (
        <g
          fill={fill}
          stroke={stroke}
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M22 10c10.5 1 16.5 8 16 29H15c0-9 10-6.5 8-21" />
          <path d="M24 18c.38 2.91-5.55 7.37-8 9-3 2-2.82 4.34-5 4-1.042-.94 1.41-3.04 0-3-1 0 .19 1.23-1 2-1 0-4.003 1-4-4 0-2 6-12 6-12s1.89-1.9 2-3.5c-.73-.994-.5-2-.5-3 1-1 3 2.5 3 2.5h2s.78-1.992 2.5-3c1 0 1 3 1 3" />
          <circle cx="9.5" cy="25.5" r="0.6" fill={detail} stroke={detail} />
          <path
            d="M15 15.5a.5 1.5 0 1 1-1 0 .5 1.5 0 1 1 1 0z"
            transform="matrix(0.866,0.5,-0.5,0.866,9.693,-5.173)"
            fill={detail}
            stroke={detail}
          />
          {!isWhite && (
            <path
              d="M24.55 10.4l-.45 1.45.5.15c3.15 1 5.65 2.49 7.9 6.75S35.75 29.06 35.25 39l-.05.5h2.25l.05-.5c.5-10.06-.88-16.85-3.25-21.34-2.37-4.49-5.79-6.64-9.19-7.16l-.51-.1z"
              fill={detail}
              stroke="none"
            />
          )}
        </g>
      )}

      {code[1] === 'b' && (
        <g
          fill={fill}
          stroke={stroke}
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M9 36c3.39-.97 10.11.43 13.5-2 3.39 2.43 10.11 1.03 13.5 2 0 0 1.65.54 3 2-.68.97-1.65.99-3 .5-3.39-.97-10.11.46-13.5-1-3.39 1.46-10.11.03-13.5 1-1.35.49-2.32.47-3-.5 1.35-1.94 3-2 3-2z" />
          <path d="M15 32c2.5 2.5 12.5 2.5 15 0 .5-1.5 0-2 0-2 0-2.5-2.5-4-2.5-4 5.5-1.5 6-11.5-5-15.5-11 4-10.5 14-5 15.5 0 0-2.5 1.5-2.5 4 0 0-.5.5 0 2z" />
          <circle cx="22.5" cy="8" r="2.5" />
          <path
            d="M17.5 26h10M15 30h15m-7.5-14.5v5M20 18h5"
            fill="none"
            stroke={detail}
            strokeWidth={isWhite ? '1.3' : '1.2'}
          />
        </g>
      )}

      {code[1] === 'q' && (
        <g
          fill={fill}
          stroke={stroke}
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="6" cy="12" r="2" />
          <circle cx="14" cy="9" r="2" />
          <circle cx="22.5" cy="8" r="2" />
          <circle cx="31" cy="9" r="2" />
          <circle cx="39" cy="12" r="2" />
          <path d="M9 26c8.5-1.5 21-1.5 27 0l2.5-12.5L31 25l-.3-14.1-5.2 13.6-3-14.5-3 14.5-5.2-13.6L14 25 6.5 13.5 9 26z" />
          <path d="M9 26c0 2 1.5 2 2.5 4 1 1.5 1 1 .5 3.5-1.5 1-1.5 2.5-1.5 2.5-1.5 1.5.5 2.5.5 2.5 6.5 1 16.5 1 23 0 0 0 1.5-1 0-2.5 0 0 .5-1.5-1-2.5-.5-2.5-.5-2 .5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z" />
          <path d="M11.5 30c3.5-1 18.5-1 22 0M12 33.5c6-1 15-1 21 0" fill="none" stroke={detail} strokeWidth="1.2" />
        </g>
      )}

      {code[1] === 'k' && (
        <g
          fill={fill}
          stroke={stroke}
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M22.5 11.63V6M20 8h5" fill="none" />
          <path d="M22.5 25s4.5-7.5 3-10.5c0 0-1-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5" />
          <path d="M11.5 37c5.5 3.5 15.5 3.5 21 0v-7s9-4.5 6-10.5c-4-6.5-13.5-3.5-16 4V27v-3.5c-3.5-7.5-13-10.5-16-4-3 6 5 10 5 10V37z" />
          <path
            d="M11.5 30c5.5-3 15.5-3 21 0M11.5 33.5c5.5-3 15.5-3 21 0M11.5 37c5.5-3 15.5-3 21 0"
            fill="none"
            stroke={detail}
            strokeWidth="1.2"
          />
        </g>
      )}
    </svg>
  );
};
```

## File: `src/components/ChessBoard.tsx`

```tsx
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
```

## File: `src/components/FlameRating.tsx`

```tsx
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
```

## File: `src/components/PlaybackBar.tsx`

```tsx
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
```

## File: `src/components/LibraryView.tsx`

```tsx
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
```

## File: `src/components/LessonTabs.tsx`

```tsx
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

    if (move.san === activePuzzle.solutionSan) {
      setPuzzleFen(chess.fen());
      setPuzzleLastMove({ from: move.from, to: move.to });
      setPuzzleStatus('solved');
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
                    Nailed it! ({activePuzzle.solutionSan})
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
          <h2 className="text-xl font-bold text-white">3 mistakes players make most</h2>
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
```

## File: `src/components/PracticeView.tsx`

```tsx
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

  const currentFrame = frames[ply] ?? frames[0];
  const expectedMove = ply < moves.length ? moves[ply] : null;
  const isDone = ply >= moves.length;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!expectedMove || isDone) return;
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

        if (nextPly >= 5) onComplete();

        // White responds automatically
        window.setTimeout(() => {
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
    setPly(1);
    setInputSan('');
    setKnightHelp(null);
    setPingSquares([]);
    setFeedbackTone('neutral');
    setFeedback('Reset to move 1 (after 1.e4). Type Black’s reply!');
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
              onClick={() => setLevel(lvl.id)}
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
              disabled={isDone}
              placeholder="Type SAN (e.g. c5, Nf6, a6)"
              autoComplete="off"
              className="flex-1 h-10 rounded-lg bg-[#0E1013] border border-[#2D3440] px-3 text-sm font-mono text-white placeholder-[#5C6473] focus:outline-none focus:border-emerald-500"
            />
            <button
              type="submit"
              disabled={isDone}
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
              onClick={() => setPeekActive((p) => !p)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#1F242E] hover:bg-[#2A313E] text-xs font-medium text-[#E5E7EB] cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5 text-emerald-400" />
              {peekActive ? 'Hide board' : 'Peek'}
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
```

## File: `src/data/openings.json`

```json
{
  "version": "1.0.0",
  "openings": [
    {
      "id": "sicilian-najdorf",
      "name": "Sicilian Najdorf",
      "eco": "B90–B99",
      "side": "black",
      "risk": 4,
      "aggression": "Razor-Sharp",
      "unlocked": true,
      "tagline": "Play for a win from move five by stopping b5 jumps and launching a queenside storm.",
      "previewFen": "rnbqkb1r/1p2pppp/p2p1n2/8/3NP3/2N5/PPP2PPP/R1BQKB1R w KQkq - 0 6",
      "lichessNote": "Verify deeper theory with the Lichess Opening Explorer.",
      "planReminder": [
        "Stop Nb5 and Bb5 with ...a6, then prepare queenside counterplay with ...b5.",
        "Against aggressive kingside setups, count the race: attack the c3 knight and c-file fast.",
        "Don't panic about the d5 hole — keep pieces active so ...d5 or ...Nb6/...Nc5 stays ready."
      ],
      "bigIdea": {
        "paragraphs": [
          "Black plays for a win from move 5. The humble move ...a6 stops White's knight and bishop from jumping to b5, and it prepares the queenside expansion ...b5.",
          "You get the classic Sicilian pawn structure: your d6 pawn fights White's e4 pawn for control of the centre, while your c-file stays open for your rooks.",
          "In the sharpest lines, both kings castle on opposite sides. White charges at your king on the kingside, and you storm back on the queenside.",
          "Risk is 4 out of 5 flames. It is sharp and rewards understanding, not autopilot — if you drift, White's attack lands first."
        ],
        "famousPlayers": [
          "Bobby Fischer",
          "Garry Kasparov",
          "Maxime Vachier-Lagrave",
          "Anish Giri",
          "Viswanathan Anand"
        ],
        "reward": "Real winning chances with Black, an unbalanced fight, and a flexible setup that works against almost every White system.",
        "cost": "Less margin for lazy moves. Ignoring White's kingside pawn storm or grabbing a careless pawn can end the game quickly.",
        "analogy": "Think of the Najdorf like a counter-puncher in boxing. You slip the early jab with ...a6, keep your guard tight in the middle, and wait to launch a fierce hook straight into White's ribs on the queenside."
      },
      "mainLine": {
        "title": "English Attack (...e5 Variation)",
        "subtitle": "The modern benchmark line: opposite-side castling and an all-out race.",
        "raceNote": "The race is the whole lesson: when both sides castle opposite ways, count who arrives first. White pushes g4–g5 and f4 on the kingside; Black pushes ...b5–b4 and ...a5 on the queenside.",
        "phases": [
          { "id": "setup", "label": "1–5. Reach the Najdorf", "startPly": 1, "endPly": 10 },
          { "id": "english", "label": "6–10. English Attack", "startPly": 11, "endPly": 20 },
          { "id": "race", "label": "11–14. Start the Race", "startPly": 21, "endPly": 28 }
        ],
        "moves": [
          {
            "san": "e4",
            "comment": "White takes the centre and opens lines for the bishop and queen.",
            "ideaTag": "Centre",
            "phase": "setup",
            "arrows": [{ "from": "e4", "to": "d5", "color": "amber" }],
            "highlights": [{ "square": "e4", "color": "amber" }]
          },
          {
            "san": "c5",
            "comment": "Black fights for d4 from the side. This creates an unbalanced game.",
            "ideaTag": "Asymmetry",
            "phase": "setup",
            "arrows": [{ "from": "c5", "to": "d4", "color": "green" }],
            "highlights": [{ "square": "d4", "color": "green" }]
          },
          {
            "san": "Nf3",
            "comment": "Develops and threatens d4.",
            "ideaTag": "Development",
            "phase": "setup",
            "arrows": [{ "from": "f3", "to": "d4", "color": "amber" }]
          },
          {
            "san": "d6",
            "comment": "Supports ...Nf6 and keeps e5 under control.",
            "ideaTag": "Control",
            "phase": "setup",
            "arrows": [{ "from": "d6", "to": "e5", "color": "green" }]
          },
          {
            "san": "d4",
            "comment": "White opens the centre.",
            "ideaTag": "Break",
            "phase": "setup",
            "arrows": [{ "from": "d4", "to": "c5", "color": "amber" }]
          },
          {
            "san": "cxd4",
            "comment": "Black trades a flank pawn for White's centre pawn.",
            "ideaTag": "Trade",
            "phase": "setup",
            "highlights": [{ "square": "d4", "color": "green" }]
          },
          {
            "san": "Nxd4",
            "comment": "White recaptures with the knight in the middle of the board.",
            "ideaTag": "Centralize",
            "phase": "setup"
          },
          {
            "san": "Nf6",
            "comment": "The knight attacks e4 immediately, making White respond.",
            "ideaTag": "Tempo",
            "phase": "setup",
            "arrows": [{ "from": "f6", "to": "e4", "color": "green" }],
            "highlights": [{ "square": "e4", "color": "red" }]
          },
          {
            "san": "Nc3",
            "comment": "White defends e4 and develops.",
            "ideaTag": "Defend",
            "phase": "setup",
            "arrows": [{ "from": "c3", "to": "e4", "color": "amber" }]
          },
          {
            "san": "a6",
            "comment": "The Najdorf move. It stops Nb5 and Bb5, and prepares ...b5.",
            "ideaTag": "Najdorf",
            "phase": "setup",
            "arrows": [
              { "from": "a6", "to": "b5", "color": "green" },
              { "from": "b7", "to": "b5", "color": "blue" }
            ],
            "highlights": [{ "square": "b5", "color": "green" }]
          },
          {
            "san": "Be3",
            "comment": "White's English Attack setup: controls the a7–g1 diagonal before f3, Qd2, O-O-O and g4.",
            "ideaTag": "English Attack",
            "phase": "english",
            "arrows": [{ "from": "e3", "to": "b6", "color": "amber" }]
          },
          {
            "san": "e5",
            "comment": "Kicks the d4 knight and takes space in the centre. This is the modern way to play it.",
            "ideaTag": "Space",
            "phase": "english",
            "arrows": [{ "from": "e5", "to": "d4", "color": "green" }],
            "highlights": [{ "square": "d5", "color": "red" }]
          },
          {
            "san": "Nb3",
            "comment": "The knight retreats away from the centre push.",
            "ideaTag": "Retreat",
            "phase": "english"
          },
          {
            "san": "Be6",
            "comment": "Develops, and hits the b3 knight and a2 pawn down the diagonal.",
            "ideaTag": "Active Bishop",
            "phase": "english",
            "arrows": [
              { "from": "e6", "to": "b3", "color": "green" },
              { "from": "e6", "to": "a2", "color": "blue" }
            ]
          },
          {
            "san": "f3",
            "comment": "Supports e4 and prepares Qd2 and g4.",
            "ideaTag": "Support",
            "phase": "english",
            "arrows": [
              { "from": "f3", "to": "e4", "color": "amber" },
              { "from": "g2", "to": "g4", "color": "red" }
            ]
          },
          {
            "san": "Be7",
            "comment": "Develops and prepares castling.",
            "ideaTag": "Safety",
            "phase": "english"
          },
          {
            "san": "Qd2",
            "comment": "White connects the rooks for O-O-O.",
            "ideaTag": "Connect",
            "phase": "english",
            "arrows": [{ "from": "e1", "to": "c1", "color": "amber" }]
          },
          {
            "san": "O-O",
            "comment": "Black tucks the king away early.",
            "ideaTag": "Castle",
            "phase": "english"
          },
          {
            "san": "O-O-O",
            "comment": "Opposite-side castling — the green light for both sides to attack.",
            "ideaTag": "Race On",
            "phase": "english",
            "arrows": [
              { "from": "g2", "to": "g5", "color": "red" },
              { "from": "b7", "to": "b4", "color": "green" }
            ]
          },
          {
            "san": "Nbd7",
            "comment": "Develops flexibly. This knight heads for b6 or c5 to hit the queenside.",
            "ideaTag": "Flexible",
            "phase": "english",
            "arrows": [
              { "from": "d7", "to": "b6", "color": "green" },
              { "from": "d7", "to": "c5", "color": "blue" }
            ]
          },
          {
            "san": "g4",
            "comment": "White starts the kingside pawn storm.",
            "ideaTag": "Storm",
            "phase": "race",
            "arrows": [{ "from": "g4", "to": "g5", "color": "red" }]
          },
          {
            "san": "b5",
            "comment": "Black starts the queenside pawn storm right back.",
            "ideaTag": "Counter-Storm",
            "phase": "race",
            "arrows": [{ "from": "b5", "to": "b4", "color": "green" }]
          },
          {
            "san": "g5",
            "comment": "g5 kicks the f6 knight away from its comfy post.",
            "ideaTag": "Tempo",
            "phase": "race",
            "arrows": [{ "from": "g5", "to": "f6", "color": "red" }],
            "highlights": [{ "square": "f6", "color": "red" }]
          },
          {
            "san": "b4",
            "comment": "Counter-attack! Instead of panicking, ...b4 kicks the c3 knight right back.",
            "ideaTag": "Counter-Punch",
            "phase": "race",
            "arrows": [{ "from": "b4", "to": "c3", "color": "green" }],
            "highlights": [{ "square": "c3", "color": "amber" }]
          },
          {
            "san": "Ne2",
            "comment": "White's knight retreats to stay safe and eye the kingside.",
            "ideaTag": "Retreat",
            "phase": "race"
          },
          {
            "san": "Ne8",
            "comment": "Black's knight drops back safely too. It stays ready to jump to c7 or stay solid.",
            "ideaTag": "Regroup",
            "phase": "race"
          },
          {
            "san": "f4",
            "comment": "White keeps pushing pawns to pry open the kingside.",
            "ideaTag": "Attack",
            "phase": "race",
            "arrows": [
              { "from": "f4", "to": "f5", "color": "red" },
              { "from": "g5", "to": "g6", "color": "red" }
            ]
          },
          {
            "san": "a5",
            "comment": "Black keeps rolling on the queenside — the race is officially on!",
            "ideaTag": "The Race",
            "phase": "race",
            "arrows": [
              { "from": "a5", "to": "a4", "color": "green" },
              { "from": "b4", "to": "b3", "color": "green" },
              { "from": "f4", "to": "f5", "color": "red" },
              { "from": "h2", "to": "h5", "color": "red" }
            ],
            "highlights": [
              { "square": "b3", "color": "green", "label": "Target" },
              { "square": "e6", "color": "amber", "label": "Hit" }
            ]
          }
        ]
      },
      "plan": {
        "summary": "Your d6 and e5 pawns leave the d5 square looking empty, like an open parking spot — so your pieces guard it while you attack White's queenside and wait for the right moment to break with ...d5.",
        "structureFen": "r2qnrk1/3nbppp/3pb3/p3p1P1/1p2PP2/1N2B3/PPPQN2P/2KR1B1R w - - 0 15",
        "pawnStructureTitle": "The Najdorf ...e5 Shell",
        "pawnStructurePoints": [
          "Black has pawns on d6 and e5 — the d5 square is a hole, so Black's pieces (especially the e6 bishop and d7 knight) keep an eye on it.",
          "Your d6 pawn holds back e5-breaks while waiting for the classic ...d5 freeing break.",
          "Your queenside pawns (...a5 and ...b4) march straight at White's castled king."
        ],
        "piecePlacement": [
          {
            "piece": "Queen's Knight",
            "square": "d7 → b6 / c5",
            "reason": "Pressures c4, targets the b3 knight, and supports ...d5 or ...a4."
          },
          {
            "piece": "Light-Squared Bishop",
            "square": "e6",
            "reason": "Directly eyes b3 and a2, and can trade off if White gets annoying on d5."
          },
          {
            "piece": "Dark-Squared Bishop",
            "square": "e7",
            "reason": "Solid shield for the king, covers g5 and f6, supports ...d5 later."
          },
          {
            "piece": "Rooks & Queen",
            "square": "Rc8 & Qc7",
            "reason": "Aim straight down the open c-file at White's king and c2 pawn."
          }
        ],
        "pawnBreaks": [
          {
            "move": "...b5–b4",
            "side": "black",
            "goal": "Kick the c3 knight, loosen e4, and open lines against White's castled king.",
            "arrows": [{ "from": "b4", "to": "c3", "color": "green" }]
          },
          {
            "move": "...d5",
            "side": "black",
            "goal": "The big central break. If you pull this off safely, your pieces explode to life.",
            "arrows": [
              { "from": "d6", "to": "d5", "color": "green" },
              { "from": "d5", "to": "e4", "color": "blue" }
            ]
          },
          {
            "move": "g4–g5 / h4–h5",
            "side": "white",
            "goal": "Chase the f6 knight and crack open the g-file and h-file toward Black's king.",
            "arrows": [
              { "from": "g5", "to": "g6", "color": "red" },
              { "from": "h2", "to": "h5", "color": "red" }
            ]
          }
        ],
        "blackWants": [
          "Push ...b5–b4 and ...a5 to smash open the queenside.",
          "Bring the rook to c8 and queen to c7 for c-file pressure.",
          "Use ...Nb6 or ...Nc5 to activate the knight.",
          "Land the big ...d5 central break when White overreaches."
        ],
        "whiteWants": [
          "March g4–g5 to chase away the f6 defender.",
          "Follow up with h4–h5 or f4–f5 to open files on the kingside.",
          "Drop a knight into the d5 hole with Nd5 tactics.",
          "Keep Black's queen stuck or passive."
        ],
        "arrows": [
          { "from": "a5", "to": "a4", "color": "green" },
          { "from": "b4", "to": "b3", "color": "green" },
          { "from": "g5", "to": "f6", "color": "red" },
          { "from": "f4", "to": "f5", "color": "red" }
        ],
        "highlights": [
          { "square": "d5", "color": "amber", "label": "Hole" },
          { "square": "b3", "color": "green", "label": "Target" }
        ]
      },
      "branchBaseMoves": ["e4", "c5", "Nf3", "d6", "d4", "cxd4", "Nxd4", "Nf6", "Nc3", "a6"],
      "branches": [
        {
          "id": "be3",
          "opponentMove": "Be3",
          "opponentMoveLabel": "6.Be3 (English Attack)",
          "setupLabel": "Most popular modern try",
          "replyMoves": ["e5", "Nb3", "Be6"],
          "ruleOfThumb": "Kick the knight, take the centre.",
          "explanation": "Hit the d4 knight right away with 6...e5 (or play 6...e6 if you prefer slower ...b5 ideas). Then develop your bishop actively to e6.",
          "difficulty": "Core",
          "arrows": [
            { "from": "e5", "to": "d4", "color": "green" },
            { "from": "e6", "to": "b3", "color": "blue" }
          ]
        },
        {
          "id": "bg5",
          "opponentMove": "Bg5",
          "opponentMoveLabel": "6.Bg5 (Classic Main Line)",
          "setupLabel": "Sharpest pin on f6",
          "replyMoves": ["e6", "f4", "Be7", "Qf3", "Qc7", "O-O-O", "Nbd7"],
          "ruleOfThumb": "Solid ...e6, castle short, counter on the queenside.",
          "explanation": "Avoid leaving the diagonal loose — meet 6.Bg5 with the rock-solid 6...e6, then develop ...Be7, ...Qc7, and ...Nbd7.",
          "difficulty": "Core",
          "advancedNote": "Advanced option: after 6.Bg5 e6 7.f4, the Poisoned Pawn line (7...Qb6 8.Qd2 Qxb2 9.Rb1 Qa3) is super sharp and demands deep theory. Learn the solid ...Be7 setup first.",
          "arrows": [{ "from": "g5", "to": "f6", "color": "red" }]
        },
        {
          "id": "be2",
          "opponentMove": "Be2",
          "opponentMoveLabel": "6.Be2 (Classical / Opocensky)",
          "setupLabel": "Quiet kingside castling",
          "replyMoves": ["e5", "Nb3", "Be7", "O-O", "O-O", "Be3", "Be6"],
          "ruleOfThumb": "Calm setup, play ...Be6, ...Nbd7, ...b5 when ready.",
          "explanation": "No rush here. Claim central space with 6...e5, develop comfortably, castle, and only push ...b5 once your pieces are out.",
          "difficulty": "Solid",
          "arrows": [{ "from": "e5", "to": "d4", "color": "green" }]
        },
        {
          "id": "bc4",
          "opponentMove": "Bc4",
          "opponentMoveLabel": "6.Bc4 (Sozin / Fischer-Sozin)",
          "setupLabel": "Targets f7 and e6",
          "replyMoves": ["e6", "O-O", "Be7", "Bb3", "O-O"],
          "ruleOfThumb": "Solid, then ...Nc6, ...Bd7, ...Qc7, ...Rfc8.",
          "explanation": "Don't play ...e5 here because Bc4 eyes f7 and weakens d5. Blunt the bishop immediately with 6...e6, then castle and build up on the queenside.",
          "difficulty": "Solid",
          "arrows": [
            { "from": "c4", "to": "f7", "color": "red" },
            { "from": "e6", "to": "d5", "color": "green" }
          ]
        },
        {
          "id": "f4",
          "opponentMove": "f4",
          "opponentMoveLabel": "6.f4 (Aggressive f4)",
          "setupLabel": "Direct e5 threat",
          "replyMoves": ["e6", "Qf3", "Qc7", "Be3", "Nc6"],
          "ruleOfThumb": "Meet the f4 setup with ...e6, ...Qc7, ...Be7, ...Nc6.",
          "explanation": "6...e6 keeps e5 shut down (6...e5 is also playable, though sharper). Develop smoothly with ...Qc7 and ...Nc6.",
          "difficulty": "Core",
          "arrows": [{ "from": "f4", "to": "e5", "color": "amber" }]
        },
        {
          "id": "h3",
          "opponentMove": "h3",
          "opponentMoveLabel": "6.h3 (Adams Attack)",
          "setupLabel": "Prepares a sneaky g4",
          "replyMoves": ["e5", "Nb3", "Be6"],
          "ruleOfThumb": "Keep it simple, take the centre.",
          "explanation": "White prepares g4 while stopping ...Ng4. Just take the centre with 6...e5 and develop ...Be6, ...Nbd7, and ...Be7.",
          "difficulty": "Solid",
          "arrows": [{ "from": "e5", "to": "d4", "color": "green" }]
        },
        {
          "id": "f3",
          "opponentMove": "f3",
          "opponentMoveLabel": "6.f3 (Flexible English)",
          "setupLabel": "Transposes toward Be3 lines",
          "replyMoves": ["e5", "Nb3", "Be6", "Be3"],
          "ruleOfThumb": "Take the centre, develop, keep the structure.",
          "explanation": "White keeps options open before committing the bishop. Reply just like the English Attack: 6...e5, ...Be6, and keep your setup tidy.",
          "difficulty": "Solid",
          "arrows": [{ "from": "e5", "to": "d4", "color": "green" }]
        }
      ],
      "traps": [
        {
          "id": "poisoned-pawn-queen-trap",
          "title": "The Poisoned Pawn Queen Trap",
          "subtitle": "Why grabbing b2 blindly can lose your queen on the spot.",
          "difficulty": "Advanced",
          "setupSummary": "In the 6.Bg5 Poisoned Pawn (7...Qb6), taking b2 is safe ONLY if White allows ...Qa3 (like after 8.Qd2 Qxb2 9.Rb1 Qa3). If White plays 8.a3 instead, grabbing b2 traps your queen.",
          "moves": [
            { "san": "e4", "comment": "Standard opening moves to reach the Najdorf." },
            { "san": "c5", "comment": "Black enters the Sicilian." },
            { "san": "Nf3", "comment": "Develops." },
            { "san": "d6", "comment": "Supports ...Nf6." },
            { "san": "d4", "comment": "Opens the centre." },
            { "san": "cxd4", "comment": "Trades into the Open Sicilian." },
            { "san": "Nxd4", "comment": "Recaptures." },
            { "san": "Nf6", "comment": "Attacks e4." },
            { "san": "Nc3", "comment": "Defends e4." },
            { "san": "a6", "comment": "The Najdorf move." },
            { "san": "Bg5", "comment": "White plays the sharpest 6th move." },
            { "san": "e6", "comment": "Solid reply, opening the queen diagonal." },
            { "san": "f4", "comment": "White expands aggressively." },
            {
              "san": "Qb6",
              "comment": "The Poisoned Pawn challenge: hits b2 and puts pressure on d4.",
              "arrows": [{ "from": "b6", "to": "b2", "color": "green" }]
            },
            {
              "san": "a3",
              "comment": "Looks sloppy — b2 is hanging! Don't take it on autopilot.",
              "highlights": [{ "square": "b2", "color": "red", "label": "Poison" }]
            },
            {
              "san": "Qxb2",
              "comment": "Trap sprung! Black grabs the pawn, forgetting White's pieces cover every exit."
            },
            {
              "san": "Na4",
              "comment": "The queen is completely trapped! Every single square loses her (for example, ...Qb5 Bxb5, ...Qxa3 Rxa3, ...Qb6 Nxb6, ...Qc3+ Nxc3).",
              "arrows": [
                { "from": "a4", "to": "b2", "color": "red" },
                { "from": "f1", "to": "b5", "color": "amber" }
              ],
              "highlights": [
                { "square": "b2", "color": "red", "label": "Trapped" },
                { "square": "b5", "color": "amber" },
                { "square": "a3", "color": "amber" }
              ]
            }
          ],
          "takeaway": "Never grab the b2 pawn just because it looks free. Every single escape square for the queen can vanish in one knight jump."
        },
        {
          "id": "nd5-central-clamp",
          "title": "The Nd5 Central Strike",
          "subtitle": "What happens when Black leaves the d5 square unguarded.",
          "difficulty": "Core",
          "setupSummary": "In the English Attack, White dreams of jumping a knight into d5. When Black retreats carelessly to h5, White steps straight into d5 with a powerful bind.",
          "moves": [
            { "san": "e4", "comment": "Main line English Attack setup." },
            { "san": "c5", "comment": "Sicilian Defense." },
            { "san": "Nf3", "comment": "Develops." },
            { "san": "d6", "comment": "Controls e5." },
            { "san": "d4", "comment": "Opens the centre." },
            { "san": "cxd4", "comment": "Trades." },
            { "san": "Nxd4", "comment": "Recaptures." },
            { "san": "Nf6", "comment": "Hits e4." },
            { "san": "Nc3", "comment": "Defends e4." },
            { "san": "a6", "comment": "Najdorf move." },
            { "san": "Be3", "comment": "English Attack." },
            { "san": "e5", "comment": "Takes the centre, leaving d5 empty." },
            { "san": "Nb3", "comment": "Knight drops back." },
            { "san": "Be6", "comment": "Develops." },
            { "san": "f3", "comment": "Solidifies e4." },
            { "san": "Be7", "comment": "Prepares castling." },
            { "san": "Qd2", "comment": "Prepares O-O-O." },
            { "san": "O-O", "comment": "Black castles." },
            { "san": "O-O-O", "comment": "Opposite-side castling." },
            { "san": "Nbd7", "comment": "Develops flexibly." },
            { "san": "g4", "comment": "White launches the storm." },
            { "san": "b5", "comment": "Black counters." },
            { "san": "g5", "comment": "Kicks the f6 knight." },
            {
              "san": "Nh5",
              "comment": "Wait — moving the knight off f6 stops guarding d5! Instead of ...b4, this gives White a free hand.",
              "highlights": [{ "square": "d5", "color": "red", "label": "Weak" }]
            },
            {
              "san": "Nd5",
              "comment": "Boom! White hops straight into the d5 hole attacking Be7 and dominating the centre.",
              "arrows": [
                { "from": "d5", "to": "e7", "color": "red" },
                { "from": "d5", "to": "c7", "color": "amber" }
              ]
            },
            {
              "san": "Bxd5",
              "comment": "Trading leaves Black missing the dark-square defender."
            },
            {
              "san": "exd5",
              "comment": "White opens the e-file and prepares Na5–c6 to clamp down completely on Black's queenside.",
              "arrows": [{ "from": "b3", "to": "a5", "color": "amber" }]
            }
          ],
          "takeaway": "In the Najdorf, d5 is only safe as long as your pieces keep fighting for it. Counterattack with ...b4 instead of passively drifting."
        }
      ],
      "puzzles": [
        {
          "id": "puzzle-counterpunch-b4",
          "title": "Don't Panic — Counter-Punch!",
          "prompt": "White just pushed 12.g5 attacking your f6 knight. What is the sharp Najdorf idea that hits back immediately?",
          "hint": "Look at White's knight on c3. Can your queenside pawn attack it right now?",
          "setupMoves": [
            "e4", "c5", "Nf3", "d6", "d4", "cxd4", "Nxd4", "Nf6", "Nc3", "a6",
            "Be3", "e5", "Nb3", "Be6", "f3", "Be7", "Qd2", "O-O", "O-O-O", "Nbd7",
            "g4", "b5", "g5"
          ],
          "solutionSan": "b4",
          "sideToMove": "b",
          "explanation": "12...b4! is the spirit of the Najdorf. Instead of passively retreating first, you attack White's c3 knight right back. If 13.gxf6 bxc3 14.Qxc3 Nxf6, Black keeps material even and blasts open White's king.",
          "wrongMoveFeedback": "Good instinct to defend, but there's an even sharper reply. Attack White's c3 knight first before saving your own!",
          "arrowsOnSolve": [
            { "from": "b4", "to": "c3", "color": "green" },
            { "from": "g5", "to": "f6", "color": "red" }
          ]
        },
        {
          "id": "puzzle-trap-queen",
          "title": "Punish the Greedy Queen",
          "prompt": "Black just grabbed the b2 pawn after 8.a3. Find the knight move that traps the Black queen completely.",
          "hint": "Move your c3 knight to the rim where it attacks b2 and seals off b6 and c3.",
          "setupMoves": [
            "e4", "c5", "Nf3", "d6", "d4", "cxd4", "Nxd4", "Nf6", "Nc3", "a6",
            "Bg5", "e6", "f4", "Qb6", "a3", "Qxb2"
          ],
          "solutionSan": "Na4",
          "sideToMove": "w",
          "explanation": "9.Na4! traps the Black queen on the spot. Every exit square is guarded: b5 by Bf1, b6 and c3 by Na4, a2 and a3 by Ra1, and b3 by Nd4.",
          "wrongMoveFeedback": "Not quite. Look for a knight move from c3 that attacks the queen directly and shuts down its escape squares.",
          "arrowsOnSolve": [
            { "from": "a4", "to": "b2", "color": "green" },
            { "from": "f1", "to": "b5", "color": "amber" }
          ]
        }
      ],
      "commonMistakes": [
        {
          "id": "mistake-early-b5",
          "title": "Playing ...b5 Before Developing",
          "badHabit": "Rushing ...b5 on move 6 against Bc4 before getting your e6 shield and king safety in place.",
          "whyItHurts": "Your rook on a8 and f7 pawn are still exposed. Against 6.Bc4, playing 6...b5? lets 7.Bd5 hit the a8 rook right away and force messy trades.",
          "fixInstead": "Play 6...e6 first to blunt the bishop, then develop ...Be7 and castle before expanding on the queenside.",
          "demoSetupMoves": ["e4", "c5", "Nf3", "d6", "d4", "cxd4", "Nxd4", "Nf6", "Nc3", "a6", "Bc4"],
          "mistakeMove": "b5",
          "punishmentMove": "Bd5",
          "arrows": [{ "from": "d5", "to": "a8", "color": "red" }]
        },
        {
          "id": "mistake-grabbing-pawns",
          "title": "Grabbing Pawns With the Queen",
          "badHabit": "Swinging the queen out early to snatch b2 just because it's unprotected.",
          "whyItHurts": "In sharp lines like 6.Bg5 e6 7.f4 Qb6, grabbing b2 without knowing the exact reply walks right into Na4 traps or massive development leads for White.",
          "fixInstead": "Stick to solid development (...Be7, ...Qc7, ...Nbd7) until you specifically study the Poisoned Pawn theory.",
          "demoSetupMoves": ["e4", "c5", "Nf3", "d6", "d4", "cxd4", "Nxd4", "Nf6", "Nc3", "a6", "Bg5", "e6", "f4", "Qb6", "a3"],
          "mistakeMove": "Qxb2",
          "punishmentMove": "Na4",
          "arrows": [{ "from": "a4", "to": "b2", "color": "red" }]
        },
        {
          "id": "mistake-ignoring-attack",
          "title": "Ignoring White's Kingside Attack",
          "badHabit": "Retreating passively instead of launching your own counterplay when White pushes g4–g5.",
          "whyItHurts": "In opposite-side castling, whoever blinks first loses. If you hide your knight on h5 and stop attacking the queenside, White walks into d5 and opens the h-file for free.",
          "fixInstead": "Meet g5 with counter-strikes like ...b4! kicking the c3 knight, keeping the race neck and neck.",
          "demoSetupMoves": ["e4", "c5", "Nf3", "d6", "d4", "cxd4", "Nxd4", "Nf6", "Nc3", "a6", "Be3", "e5", "Nb3", "Be6", "f3", "Be7", "Qd2", "O-O", "O-O-O", "Nbd7", "g4", "b5", "g5"],
          "mistakeMove": "Nh5",
          "punishmentMove": "Nd5",
          "arrows": [{ "from": "d5", "to": "e7", "color": "red" }]
        }
      ],
      "quiz": [
        {
          "id": "q-a6-idea",
          "type": "idea",
          "question": "What is the main idea behind 5...a6, the signature Najdorf move?",
          "setupMoves": ["e4", "c5", "Nf3", "d6", "d4", "cxd4", "Nxd4", "Nf6", "Nc3"],
          "highlightMove": "a6",
          "options": [
            {
              "label": "Stop Nb5 and Bb5, and prepare ...b5",
              "detail": "Prevents White's annoying b5 jumps while laying the groundwork for queenside expansion.",
              "isCorrect": true
            },
            {
              "label": "Prepare ...Ra7 to protect the c7 square",
              "detail": "Rook lifts on the 7th rank are not a standard move-5 idea.",
              "isCorrect": false
            },
            {
              "label": "Trade off White's f3 knight next turn",
              "detail": "White's knight is on d4, not f3, and ...a6 does not attack it.",
              "isCorrect": false
            }
          ],
          "explanation": "5...a6 is multi-purpose: it takes away the b5 square from White's pieces (especially Nb5 targeting d6) and prepares the ...b5 queenside storm."
        },
        {
          "id": "q-e5-idea",
          "type": "idea",
          "question": "Why does Black play 6...e5 against the English Attack (6.Be3)?",
          "setupMoves": ["e4", "c5", "Nf3", "d6", "d4", "cxd4", "Nxd4", "Nf6", "Nc3", "a6", "Be3"],
          "highlightMove": "e5",
          "options": [
            {
              "label": "Kick the d4 knight and grab central space",
              "detail": "Forces the knight back to b3 and opens the e6 square for Black's bishop.",
              "isCorrect": true
            },
            {
              "label": "Lock the centre permanently for a draw",
              "detail": "The Najdorf is a sharp fighting opening — Black is aiming for counterplay, not a shutdown.",
              "isCorrect": false
            },
            {
              "label": "Stop White from ever playing g4",
              "detail": "White still pushes g4 soon after; ...e5 fights in the centre, not on the g-file.",
              "isCorrect": false
            }
          ],
          "explanation": "6...e5 shoves the centralized knight back to b3, stakes a claim in the centre, and activates the c8 bishop toward e6."
        },
        {
          "id": "q-bc4-plan",
          "type": "plan",
          "question": "White just played 6.Bc4 eyeing f7. What is your best plan here?",
          "setupMoves": ["e4", "c5", "Nf3", "d6", "d4", "cxd4", "Nxd4", "Nf6", "Nc3", "a6", "Bc4"],
          "options": [
            {
              "label": "Play ...e6 to blunt the bishop, then develop solidly",
              "detail": "Shut down the a2–g8 diagonal before castling and pushing on the queenside.",
              "isCorrect": true
            },
            {
              "label": "Push ...e5 immediately to kick the d4 knight",
              "detail": "Weakens d5 and leaves the f7 diagonal wide open for White's bishop.",
              "isCorrect": false
            },
            {
              "label": "Rush ...b5 right away on move 6",
              "detail": "Walks straight into Bd5 hitting the rook on a8.",
              "isCorrect": false
            }
          ],
          "explanation": "Against 6.Bc4, think safety first: 6...e6 shuts the bishop's eye on f7 and prepares ...Be7, ...O-O, and later queenside expansion."
        },
        {
          "id": "q-race-plan",
          "type": "plan",
          "question": "Opposite-side castling is on the board and White pushes 12.g5. What plan wins the race?",
          "setupMoves": [
            "e4", "c5", "Nf3", "d6", "d4", "cxd4", "Nxd4", "Nf6", "Nc3", "a6",
            "Be3", "e5", "Nb3", "Be6", "f3", "Be7", "Qd2", "O-O", "O-O-O", "Nbd7",
            "g4", "b5", "g5"
          ],
          "options": [
            {
              "label": "Counter-punch with ...b4 to kick the c3 knight",
              "detail": "Keep attacking White's side of the board so your counterplay arrives first.",
              "isCorrect": true
            },
            {
              "label": "Stop all queenside moves and build a pawn wall on h6",
              "detail": "Giving White extra tempos on the kingside makes their attack crash through even faster.",
              "isCorrect": false
            },
            {
              "label": "Trade the queen for two minor pieces immediately",
              "detail": "No sacrifice is needed or justified here — just run the race.",
              "isCorrect": false
            }
          ],
          "explanation": "Count who arrives first! 12...b4 kicks White's knight with tempo so you stay neck and neck in the attack."
        }
      ],
      "modelGame": {
        "title": "Model Game PGN Loader",
        "pgn": null,
        "placeholderNote": "No game is hardcoded here so every single move stays 100% verified. Paste any famous Najdorf PGN from Lichess or Chessgames below to step through it on the animated board.",
        "suggestedGames": [
          {
            "players": "Kasparov vs. Topalov",
            "event": "Wijk aan Zee, 1999",
            "theme": "Famous attacking showcase (note: Pirc structure, search Najdorf classics by Kasparov or Fischer)"
          },
          {
            "players": "Anand vs. Kasparov",
            "event": "PCA World Championship, 1995",
            "theme": "Classic Najdorf tension in the main lines"
          },
          {
            "players": "Search 'Sicilian Najdorf' on Lichess Explorer",
            "event": "Masters Database",
            "theme": "Filter by 1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 a6 6.Be3 e5"
          }
        ]
      }
    },
    {
      "id": "kings-indian-defense",
      "name": "King's Indian Defense",
      "eco": "E60–E99",
      "side": "black",
      "risk": 5,
      "aggression": "Razor-Sharp",
      "unlocked": false,
      "tagline": "Let White take the centre, lock it up, and launch a ferocious kingside pawn storm.",
      "previewFen": "rnbqk2r/ppp1ppbp/3p1np1/8/2PPP3/2N5/PP3PPP/R1BQKBNR w KQkq - 0 5"
    },
    {
      "id": "grunfeld-defense",
      "name": "Grünfeld Defense",
      "eco": "D70–D99",
      "side": "black",
      "risk": 4,
      "aggression": "Aggressive",
      "unlocked": false,
      "tagline": "Challenge White's huge centre immediately with piece pressure and the ...c5 break.",
      "previewFen": "rnbqk2r/ppp1ppbp/6p1/8/3PP3/2P5/P4PPP/R1BQKBNR w KQkq - 0 7"
    },
    {
      "id": "ruy-lopez",
      "name": "Ruy Lopez",
      "eco": "C60–C99",
      "side": "white",
      "risk": 2,
      "aggression": "Balanced",
      "unlocked": false,
      "tagline": "Classic long-term pressure against Black's centre starting with the b5 pin.",
      "previewFen": "r1bqk2r/1pppbppp/p1n2n2/4p3/B3P3/5N2/PPPP1PPP/RNBQ1RK1 w kq - 4 6"
    },
    {
      "id": "queens-gambit-declined",
      "name": "Queen's Gambit Declined",
      "eco": "D30–D69",
      "side": "white",
      "risk": 2,
      "aggression": "Balanced",
      "unlocked": false,
      "tagline": "Commanding central grip and harmonious piece development against 1...d5.",
      "previewFen": "rnbqk2r/ppp1bppp/4pn2/3p2B1/2PP4/2N5/PP2PPPP/R2QKBNR w KQkq - 4 5"
    },
    {
      "id": "caro-kann-defense",
      "name": "Caro-Kann Defense",
      "eco": "B10–B19",
      "side": "black",
      "risk": 2,
      "aggression": "Aggressive",
      "unlocked": false,
      "tagline": "A rock-solid pawn shell with active piece development outside the chain.",
      "previewFen": "rn1qkbnr/pp2pppp/2p5/5b2/3PN3/8/PPP2PPP/R1BQKBNR w KQkq - 1 5"
    }
  ]
}
```

