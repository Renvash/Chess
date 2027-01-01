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
