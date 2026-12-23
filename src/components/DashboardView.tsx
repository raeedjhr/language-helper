"use client";

import { useMemo, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock,
  Flame,
  Layers,
  MessageSquare,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Target,
  Trash2,
  Volume2,
  X,
} from "lucide-react";
import {
  clearSampleData,
  computeHeatmapDays,
  computeLanguageBreakdown,
  computeStreak,
  computeTodayXp,
  computeWeeklyActivity,
  resetDashboardData,
  saveDashboardData,
} from "@/lib/dashboard-storage";
import { DashboardData, SavedSession } from "@/lib/types";

interface DashboardViewProps {
  data: DashboardData;
  onUpdateData: (next: DashboardData) => void;
  onStartNewRoleplay: () => void;
  onReplaySession: (session: SavedSession) => void;
  onSpeak: (text: string, speechCode?: string) => void;
}

const HEATMAP_COLORS: Record<0 | 1 | 2 | 3 | 4, string> = {
  0: "bg-zinc-100 border-zinc-200/60",
  1: "bg-emerald-200 border-emerald-300/70",
  2: "bg-emerald-400 border-emerald-500/70",
  3: "bg-emerald-500 border-emerald-600/70",
  4: "bg-emerald-700 border-emerald-800/70",
};

export function DashboardView({
  data,
  onUpdateData,
  onStartNewRoleplay,
  onReplaySession,
  onSpeak,
}: DashboardViewProps) {
  const [chartMetric, setChartMetric] = useState<"xp" | "turns">("xp");
  const [hoveredDayKey, setHoveredDayKey] = useState<string | null>(null);
  const [hoveredHeatmapKey, setHoveredHeatmapKey] = useState<string | null>(null);
  const [languageFilter, setLanguageFilter] = useState<string | null>(null);

  // Vocabulary Bank & Flashcard Quiz state
  const [vocabMode, setVocabMode] = useState<"list" | "quiz">("list");
  const [vocabFilter, setVocabFilter] = useState<"all" | "learning" | "mastered">("all");
  const [vocabSearch, setVocabSearch] = useState("");
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizFlipped, setQuizFlipped] = useState(false);

  // Session History expand state
  const [expandedSessions, setExpandedSessions] = useState<Record<string, boolean>>({});

  const streak = useMemo(() => computeStreak(data.sessions), [data.sessions]);
  const todayXp = useMemo(() => computeTodayXp(data.sessions), [data.sessions]);
  const weeklyActivity = useMemo(() => computeWeeklyActivity(data.sessions), [data.sessions]);
  const heatmapDays = useMemo(() => computeHeatmapDays(data.sessions, 28), [data.sessions]);
  const languageStats = useMemo(
    () => computeLanguageBreakdown(data.sessions, data.vocabulary),
    [data.sessions, data.vocabulary]
  );

  const totalTurns = useMemo(
    () => data.sessions.reduce((acc, s) => acc + s.userTurns, 0),
    [data.sessions]
  );
  const totalMinutes = useMemo(
    () => data.sessions.reduce((acc, s) => acc + s.durationMinutes, 0),
    [data.sessions]
  );
  const masteredCount = useMemo(
    () => data.vocabulary.filter((v) => v.mastered).length,
    [data.vocabulary]
  );
  const masteredPct =
    data.vocabulary.length > 0 ? Math.round((masteredCount / data.vocabulary.length) * 100) : 0;

  const dailyGoalPct = Math.min(100, Math.round((todayXp / Math.max(1, data.dailyGoalXp)) * 100));
  const ringRadius = 20;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference - (dailyGoalPct / 100) * ringCircumference;

  // Filtered collections
  const filteredSessions = useMemo(() => {
    const list = languageFilter
      ? data.sessions.filter((s) => s.languageId === languageFilter)
      : data.sessions;
    return [...list].sort(
      (a, b) => new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
    );
  }, [data.sessions, languageFilter]);

  const filteredVocab = useMemo(() => {
    const q = vocabSearch.trim().toLowerCase();
    return data.vocabulary.filter((v) => {
      if (languageFilter && v.languageId !== languageFilter) return false;
      if (vocabFilter === "learning" && v.mastered) return false;
      if (vocabFilter === "mastered" && !v.mastered) return false;
      if (q) {
        const matchTerm = v.term.toLowerCase().includes(q);
        const matchMeaning = v.meaning.toLowerCase().includes(q);
        const matchRoman = v.romanization?.toLowerCase().includes(q) ?? false;
        if (!matchTerm && !matchMeaning && !matchRoman) return false;
      }
      return true;
    });
  }, [data.vocabulary, languageFilter, vocabFilter, vocabSearch]);

  const recentImprovements = useMemo(() => {
    const items: Array<{
      id: string;
      original: string;
      better: string;
      reason: string;
      languageFlag: string;
      speechCode: string;
      scenarioTitle: string;
    }> = [];

    for (const s of filteredSessions) {
      for (let i = 0; i < s.improvements.length; i += 1) {
        const imp = s.improvements[i];
        items.push({
          id: `${s.id}-imp-${i}`,
          original: imp.original,
          better: imp.better,
          reason: imp.reason,
          languageFlag: s.languageFlag,
          speechCode: s.speechCode,
          scenarioTitle: s.scenarioTitle,
        });
      }
    }
    return items.slice(0, 6);
  }, [filteredSessions]);

  const maxWeeklyVal = useMemo(() => {
    const rawMax = weeklyActivity.reduce(
      (m, pt) => Math.max(m, chartMetric === "xp" ? pt.xp : pt.turns),
      0
    );
    if (chartMetric === "xp") {
      return Math.max(rawMax, data.dailyGoalXp, 40);
    }
    return Math.max(rawMax, 5);
  }, [weeklyActivity, chartMetric, data.dailyGoalXp]);

  const hoveredDay = weeklyActivity.find((d) => d.dateKey === hoveredDayKey) ?? null;
  const hoveredHeatmapDay = heatmapDays.find((d) => d.dateKey === hoveredHeatmapKey) ?? null;
  const isEmpty = data.sessions.length === 0 && data.vocabulary.length === 0;

  const activeLanguageLabel =
    languageFilter && languageStats.find((l) => l.languageId === languageFilter);

  const handleGoalChange = (goalXp: number) => {
    const next = { ...data, dailyGoalXp: goalXp };
    saveDashboardData(next);
    onUpdateData(next);
  };

  const handleToggleMastered = (vocabId: string) => {
    const next: DashboardData = {
      ...data,
      vocabulary: data.vocabulary.map((v) =>
        v.id === vocabId ? { ...v, mastered: !v.mastered } : v
      ),
    };
    saveDashboardData(next);
    onUpdateData(next);
  };

  const handleDeleteVocab = (vocabId: string) => {
    const nextList = data.vocabulary.filter((v) => v.id !== vocabId);
    const next: DashboardData = { ...data, vocabulary: nextList };
    saveDashboardData(next);
    onUpdateData(next);
    if (quizIndex >= Math.max(0, filteredVocab.length - 1)) {
      setQuizIndex(0);
      setQuizFlipped(false);
    }
  };

  const handleClearDemo = () => {
    setLanguageFilter(null);
    onUpdateData(clearSampleData(data));
  };

  const handleResetAll = () => {
    setLanguageFilter(null);
    onUpdateData(resetDashboardData("empty"));
  };

  const handleLoadDemo = () => {
    setLanguageFilter(null);
    onUpdateData(resetDashboardData("sample"));
  };

  const safeQuizIndex =
    filteredVocab.length > 0 ? Math.min(quizIndex, filteredVocab.length - 1) : 0;
  const currentQuizCard = filteredVocab[safeQuizIndex] ?? null;

  const advanceQuiz = (step: number) => {
    if (filteredVocab.length === 0) return;
    setQuizFlipped(false);
    setQuizIndex((prev) => (prev + step + filteredVocab.length) % filteredVocab.length);
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl">
            Learning Dashboard
          </h1>
          <p className="mt-1 text-sm text-zinc-600">
            Track your streaks, review saved phrases, and jump back into roleplay practice.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {data.hasSampleData && (
            <button
              type="button"
              onClick={handleClearDemo}
              className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs font-medium text-zinc-700 transition hover:bg-zinc-50"
            >
              <X className="h-3.5 w-3.5 text-zinc-500" />
              Clear Demo Data
            </button>
          )}
          {!isEmpty ? (
            <button
              type="button"
              onClick={handleResetAll}
              className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs font-medium text-zinc-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-700"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset All
            </button>
          ) : (
            <button
              type="button"
              onClick={handleLoadDemo}
              className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs font-medium text-zinc-700 transition hover:bg-zinc-50"
            >
              <Sparkles className="h-3.5 w-3.5 text-emerald-600" />
              Load Demo Data
            </button>
          )}

          <button
            type="button"
            onClick={onStartNewRoleplay}
            className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-zinc-800 sm:text-sm"
          >
            <Plus className="h-4 w-4" />
            New Roleplay
          </button>
        </div>
      </div>

      {/* Demo Data Notice */}
      {data.hasSampleData && (
        <div className="flex flex-col items-start justify-between gap-2 rounded-2xl border border-emerald-200/80 bg-emerald-50/70 px-4 py-3 text-xs text-emerald-950 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>
              <strong>Sample progress is preloaded</strong> so you can explore charts, flashcards,
              and recaps right away. Real roleplays you finish are saved automatically.
            </span>
          </div>
          <button
            type="button"
            onClick={handleClearDemo}
            className="shrink-0 font-semibold text-emerald-800 underline-offset-2 hover:underline"
          >
            Clear Demo Data
          </button>
        </div>
      )}

      {/* Active language filter chip */}
      {activeLanguageLabel && (
        <div className="flex items-center justify-between rounded-xl border border-zinc-200 bg-white px-4 py-2 text-xs text-zinc-700">
          <span>
            Filtering Vocabulary, Phrasing Upgrades, and History by{" "}
            <strong>
              {activeLanguageLabel.languageFlag} {activeLanguageLabel.languageName}
            </strong>
          </span>
          <button
            type="button"
            onClick={() => setLanguageFilter(null)}
            className="inline-flex items-center gap-1 rounded-md bg-zinc-100 px-2 py-1 font-medium text-zinc-700 hover:bg-zinc-200"
          >
            <X className="h-3 w-3" />
            All languages
          </button>
        </div>
      )}

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        {/* KPI 1: Active Streak */}
        <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-500">Active Streak</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <Flame className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl font-bold text-zinc-900">{streak.currentStreak}</span>
            <span className="text-xs font-medium text-zinc-500">
              {streak.currentStreak === 1 ? "day" : "days"}
            </span>
          </div>
          <div className="mt-2 flex items-center justify-between text-[11px]">
            <span className="text-zinc-500">Best: {streak.longestStreak}d</span>
            {streak.practicedToday ? (
              <span className="rounded-full bg-emerald-50 px-2 py-0.5 font-medium text-emerald-700">
                Practiced today
              </span>
            ) : (
              <span className="rounded-full bg-amber-50 px-2 py-0.5 font-medium text-amber-700">
                Practice today
              </span>
            )}
          </div>
        </div>

        {/* KPI 2: Daily XP Goal */}
        <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-500">Daily XP Goal</span>
            <select
              aria-label="Daily XP Goal"
              value={data.dailyGoalXp}
              onChange={(e) => handleGoalChange(Number(e.target.value))}
              className="rounded-lg border border-zinc-200 bg-zinc-50 px-2 py-0.5 text-[11px] font-medium text-zinc-700 outline-none focus:border-emerald-600"
            >
              <option value={30}>30 XP</option>
              <option value={60}>60 XP</option>
              <option value={100}>100 XP</option>
            </select>
          </div>
          <div className="mt-2 flex items-center gap-3">
            <div className="relative h-12 w-12 shrink-0">
              <svg className="h-12 w-12 -rotate-90" viewBox="0 0 48 48">
                <circle
                  cx="24"
                  cy="24"
                  r={ringRadius}
                  fill="none"
                  stroke="#e4e4e7"
                  strokeWidth="4.5"
                />
                <circle
                  cx="24"
                  cy="24"
                  r={ringRadius}
                  fill="none"
                  stroke="#059669"
                  strokeWidth="4.5"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringOffset}
                />
              </svg>
              <span className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-zinc-800">
                {dailyGoalPct}%
              </span>
            </div>
            <div>
              <div className="text-lg font-bold text-zinc-900">
                {todayXp}{" "}
                <span className="text-xs font-normal text-zinc-500">/ {data.dailyGoalXp} XP</span>
              </div>
              <div className="text-[11px] text-zinc-500">
                {todayXp >= data.dailyGoalXp
                  ? "Daily goal hit!"
                  : `${data.dailyGoalXp - todayXp} XP to go today`}
              </div>
            </div>
          </div>
        </div>

        {/* KPI 3: Roleplays Completed */}
        <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-500">Roleplays Completed</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <MessageSquare className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl font-bold text-zinc-900">{data.sessions.length}</span>
            <span className="text-xs font-medium text-zinc-500">
              {data.sessions.length === 1 ? "session" : "sessions"}
            </span>
          </div>
          <div className="mt-2 flex items-center justify-between text-[11px] text-zinc-500">
            <span>{totalTurns} turns spoken</span>
            <span>{totalMinutes} min total</span>
          </div>
        </div>

        {/* KPI 4: Vocabulary Bank */}
        <div className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-500">Vocabulary Bank</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-zinc-100 text-zinc-700">
              <BookOpen className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl font-bold text-zinc-900">{data.vocabulary.length}</span>
            <span className="text-xs font-medium text-zinc-500">phrases saved</span>
          </div>
          <div className="mt-2 flex items-center justify-between text-[11px] text-zinc-500">
            <span>{masteredCount} mastered</span>
            <span className="font-medium text-emerald-700">{masteredPct}% mastery</span>
          </div>
        </div>
      </div>

      {/* Interactive Charts Row */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* 7-Day Practice Chart */}
        <section className="flex flex-col justify-between rounded-2xl border border-zinc-200 bg-white p-5 shadow-2xs lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-zinc-900">7-Day Practice Activity</h2>
              <p className="text-xs text-zinc-500">
                {hoveredDay
                  ? `${hoveredDay.fullLabel}: ${hoveredDay.xp} XP · ${hoveredDay.turns} turns · ${hoveredDay.sessionsCount} session${hoveredDay.sessionsCount === 1 ? "" : "s"}`
                  : "Hover a bar to inspect daily XP, turns, and sessions."}
              </p>
            </div>

            <div className="inline-flex rounded-xl border border-zinc-200 bg-zinc-50 p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setChartMetric("xp")}
                className={`rounded-lg px-2.5 py-1 font-medium transition ${
                  chartMetric === "xp"
                    ? "bg-white text-zinc-900 shadow-2xs"
                    : "text-zinc-500 hover:text-zinc-800"
                }`}
              >
                XP
              </button>
              <button
                type="button"
                onClick={() => setChartMetric("turns")}
                className={`rounded-lg px-2.5 py-1 font-medium transition ${
                  chartMetric === "turns"
                    ? "bg-white text-zinc-900 shadow-2xs"
                    : "text-zinc-500 hover:text-zinc-800"
                }`}
              >
                Turns
              </button>
            </div>
          </div>

          <div className="relative mt-6 h-44">
            {/* Dashed daily goal line in XP mode */}
            {chartMetric === "xp" && (
              <div
                className="pointer-events-none absolute right-0 left-0 z-10 border-t border-dashed border-emerald-500/50"
                style={{
                  bottom: `${Math.min(100, (data.dailyGoalXp / maxWeeklyVal) * 100)}%`,
                }}
              >
                <span className="absolute -top-4 right-0 rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-medium text-emerald-700">
                  Goal {data.dailyGoalXp} XP
                </span>
              </div>
            )}

            <div className="grid h-full grid-cols-7 items-end gap-2 sm:gap-3">
              {weeklyActivity.map((point) => {
                const value = chartMetric === "xp" ? point.xp : point.turns;
                const heightPct = value > 0 ? Math.max(8, (value / maxWeeklyVal) * 100) : 3;
                const isToday = point.dateKey === weeklyActivity[weeklyActivity.length - 1]?.dateKey;

                return (
                  <div
                    key={point.dateKey}
                    onMouseEnter={() => setHoveredDayKey(point.dateKey)}
                    onMouseLeave={() => setHoveredDayKey(null)}
                    className="group flex h-full flex-col items-center justify-end gap-1.5"
                  >
                    <span className="text-[10px] font-medium text-zinc-400 group-hover:text-zinc-700">
                      {value > 0 ? value : ""}
                    </span>
                    <div className="flex w-full flex-1 items-end">
                      <div
                        className={`w-full rounded-t-lg transition-all duration-200 ${
                          value === 0
                            ? "bg-zinc-100"
                            : isToday
                              ? "bg-emerald-600 group-hover:bg-emerald-700"
                              : "bg-zinc-800 group-hover:bg-emerald-600"
                        }`}
                        style={{ height: `${heightPct}%` }}
                      />
                    </div>
                    <span
                      className={`text-[11px] ${
                        isToday ? "font-semibold text-emerald-700" : "text-zinc-500"
                      }`}
                    >
                      {point.shortDay}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Languages & 28-Day Streak Heatmap */}
        <section className="flex flex-col justify-between gap-5 rounded-2xl border border-zinc-200 bg-white p-5 shadow-2xs lg:col-span-5">
          {/* Language Breakdown */}
          <div>
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-zinc-900">Languages Practiced</h2>
              {languageFilter && (
                <button
                  type="button"
                  onClick={() => setLanguageFilter(null)}
                  className="text-[11px] font-medium text-emerald-700 hover:underline"
                >
                  Show all
                </button>
              )}
            </div>
            {languageStats.length === 0 ? (
              <p className="mt-2 text-xs text-zinc-400">
                Complete a roleplay to see your language breakdown.
              </p>
            ) : (
              <div className="mt-3 space-y-2">
                {languageStats.map((stat) => {
                  const active = languageFilter === stat.languageId;
                  return (
                    <button
                      key={stat.languageId}
                      type="button"
                      onClick={() =>
                        setLanguageFilter((prev) =>
                          prev === stat.languageId ? null : stat.languageId
                        )
                      }
                      className={`w-full rounded-xl border p-2 text-left transition ${
                        active
                          ? "border-emerald-600 bg-emerald-50/60"
                          : "border-zinc-100 bg-zinc-50/60 hover:border-zinc-200"
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-zinc-800">
                          {stat.languageFlag} {stat.languageName}
                        </span>
                        <span className="text-[11px] text-zinc-500">
                          {stat.sessionsCount} {stat.sessionsCount === 1 ? "chat" : "chats"} ·{" "}
                          {stat.vocabCount} words
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-zinc-200/80">
                        <div
                          className="h-full rounded-full bg-emerald-600 transition-all"
                          style={{ width: `${Math.max(stat.sharePercent, 6)}%` }}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* 28-Day Streak Heatmap */}
          <div className="border-t border-zinc-100 pt-4">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-semibold text-zinc-800">28-Day Consistency</span>
              <span className="text-[11px] text-zinc-500">
                {hoveredHeatmapDay
                  ? `${hoveredHeatmapDay.fullLabel}: ${hoveredHeatmapDay.xp} XP`
                  : "Last 4 weeks"}
              </span>
            </div>
            <div className="grid grid-cols-7 gap-1.5">
              {heatmapDays.map((day) => (
                <div
                  key={day.dateKey}
                  title={`${day.fullLabel}: ${day.xp} XP (${day.sessionsCount} sessions)`}
                  onMouseEnter={() => setHoveredHeatmapKey(day.dateKey)}
                  onMouseLeave={() => setHoveredHeatmapKey(null)}
                  className={`h-6 rounded-md border transition hover:scale-105 ${HEATMAP_COLORS[day.intensity]}`}
                />
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* Learning Hub Row */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Vocabulary Bank & Quick Flashcard Quiz */}
        <section className="flex flex-col rounded-2xl border border-zinc-200 bg-white p-5 shadow-2xs lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-zinc-900">Vocabulary Bank</h2>
              <p className="text-xs text-zinc-500">
                Phrases collected from your sessions. Switch to Flashcard Quiz to test yourself.
              </p>
            </div>

            <div className="inline-flex rounded-xl border border-zinc-200 bg-zinc-50 p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setVocabMode("list")}
                className={`rounded-lg px-2.5 py-1 font-medium transition ${
                  vocabMode === "list"
                    ? "bg-white text-zinc-900 shadow-2xs"
                    : "text-zinc-500 hover:text-zinc-800"
                }`}
              >
                List
              </button>
              <button
                type="button"
                onClick={() => {
                  setVocabMode("quiz");
                  setQuizIndex(0);
                  setQuizFlipped(false);
                }}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 font-medium transition ${
                  vocabMode === "quiz"
                    ? "bg-white text-zinc-900 shadow-2xs"
                    : "text-zinc-500 hover:text-zinc-800"
                }`}
              >
                <Layers className="h-3 w-3" />
                Flashcard Quiz
              </button>
            </div>
          </div>

          {/* Search & filter pills */}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {vocabMode === "list" && (
              <div className="relative min-w-[180px] flex-1">
                <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
                <input
                  type="text"
                  value={vocabSearch}
                  onChange={(e) => setVocabSearch(e.target.value)}
                  placeholder="Search saved phrases..."
                  className="w-full rounded-xl border border-zinc-200 bg-zinc-50/70 py-1.5 pr-3 pl-8 text-xs text-zinc-900 outline-none focus:border-emerald-600 focus:bg-white"
                />
              </div>
            )}

            <div className="flex items-center gap-1 text-[11px]">
              {(["all", "learning", "mastered"] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => {
                    setVocabFilter(tab);
                    setQuizIndex(0);
                    setQuizFlipped(false);
                  }}
                  className={`rounded-full px-2.5 py-1 font-medium capitalize transition ${
                    vocabFilter === tab
                      ? "bg-zinc-900 text-white"
                      : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          {/* Vocab Content */}
          {filteredVocab.length === 0 ? (
            <div className="mt-6 flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-zinc-200 bg-zinc-50/50 p-8 text-center">
              <BookOpen className="h-7 w-7 text-zinc-300" />
              <p className="mt-2 text-xs font-medium text-zinc-600">
                {data.vocabulary.length === 0
                  ? "No vocabulary saved yet."
                  : "No phrases match your current filter."}
              </p>
              {data.vocabulary.length === 0 && (
                <button
                  type="button"
                  onClick={onStartNewRoleplay}
                  className="mt-3 inline-flex items-center gap-1 rounded-lg bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-zinc-800"
                >
                  Start a Roleplay <ArrowRight className="h-3 w-3" />
                </button>
              )}
            </div>
          ) : vocabMode === "list" ? (
            <div className="mt-3 max-h-[340px] space-y-2 overflow-y-auto pr-1">
              {filteredVocab.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-zinc-200/80 bg-[#f8f7f4]/60 px-3.5 py-2.5"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-sm leading-none">{item.languageFlag}</span>
                      <span className="text-sm font-semibold text-zinc-900">{item.term}</span>
                      {item.romanization && (
                        <span className="text-xs italic text-zinc-500">({item.romanization})</span>
                      )}
                      <span className="rounded-full bg-white px-2 py-0.5 text-[10px] text-zinc-500 ring-1 ring-zinc-200/80">
                        {item.scenarioTitle}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-zinc-600">{item.meaning}</p>
                  </div>

                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onSpeak(item.term, item.speechCode)}
                      className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-white hover:text-zinc-800"
                      title="Listen"
                    >
                      <Volume2 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleMastered(item.id)}
                      className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium transition ${
                        item.mastered
                          ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                          : "bg-white text-zinc-600 ring-1 ring-zinc-200 hover:bg-zinc-100"
                      }`}
                      title={item.mastered ? "Marked mastered" : "Mark as mastered"}
                    >
                      <Check className="h-3 w-3" />
                      {item.mastered ? "Mastered" : "Learn"}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteVocab(item.id)}
                      className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-red-50 hover:text-red-600"
                      title="Remove phrase"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            /* Flashcard Quiz Mode */
            currentQuizCard && (
              <div className="mt-4 flex flex-1 flex-col justify-between gap-4">
                <div className="flex items-center justify-between text-xs text-zinc-500">
                  <span>
                    Card {safeQuizIndex + 1} of {filteredVocab.length} ·{" "}
                    {currentQuizCard.languageFlag} {currentQuizCard.languageName}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                      currentQuizCard.mastered
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {currentQuizCard.mastered ? "Mastered" : "Learning"}
                  </span>
                </div>

                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => setQuizFlipped((f) => !f)}
                  onKeyDown={(e) => {
                    if (e.key === " " || e.key === "Enter") {
                      e.preventDefault();
                      setQuizFlipped((f) => !f);
                    }
                  }}
                  className="flex min-h-[190px] cursor-pointer flex-col items-center justify-center rounded-2xl border border-zinc-200 bg-[#f8f7f4] p-6 text-center transition hover:border-emerald-400"
                >
                  {!quizFlipped ? (
                    <>
                      <span className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">
                        Click card to reveal meaning
                      </span>
                      <div className="mt-3 text-2xl font-bold text-zinc-900">
                        {currentQuizCard.term}
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSpeak(currentQuizCard.term, currentQuizCard.speechCode);
                        }}
                        className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                        Listen
                      </button>
                    </>
                  ) : (
                    <>
                      <span className="text-[11px] font-medium uppercase tracking-wider text-emerald-700">
                        English Meaning
                      </span>
                      <div className="mt-2 text-xl font-bold text-zinc-900">
                        {currentQuizCard.meaning}
                      </div>
                      {currentQuizCard.romanization && (
                        <div className="mt-1 text-sm italic text-zinc-500">
                          {currentQuizCard.romanization}
                        </div>
                      )}
                      <div className="mt-2 text-xs text-zinc-400">
                        From: {currentQuizCard.scenarioTitle}
                      </div>
                    </>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => advanceQuiz(-1)}
                      className="rounded-lg border border-zinc-200 p-2 text-zinc-600 hover:bg-zinc-50"
                      aria-label="Previous card"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => advanceQuiz(1)}
                      className="rounded-lg border border-zinc-200 p-2 text-zinc-600 hover:bg-zinc-50"
                      aria-label="Next card"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        if (currentQuizCard.mastered) {
                          handleToggleMastered(currentQuizCard.id);
                        }
                        advanceQuiz(1);
                      }}
                      className="rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
                    >
                      Still Learning
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (!currentQuizCard.mastered) {
                          handleToggleMastered(currentQuizCard.id);
                        }
                        advanceQuiz(1);
                      }}
                      className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                    >
                      <Check className="h-3.5 w-3.5" />
                      Got It (Mastered)
                    </button>
                  </div>
                </div>
              </div>
            )
          )}
        </section>

        {/* Recent Phrasing Upgrades */}
        <section className="flex flex-col rounded-2xl border border-zinc-200 bg-white p-5 shadow-2xs lg:col-span-5">
          <div>
            <h2 className="text-sm font-semibold text-zinc-900">Recent Phrasing Upgrades</h2>
            <p className="text-xs text-zinc-500">
              Natural corrections collected from your completed conversations.
            </p>
          </div>

          {recentImprovements.length === 0 ? (
            <div className="mt-6 flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-zinc-200 bg-zinc-50/50 p-8 text-center">
              <Target className="h-7 w-7 text-zinc-300" />
              <p className="mt-2 text-xs font-medium text-zinc-600">
                No phrasing upgrades recorded yet.
              </p>
            </div>
          ) : (
            <div className="mt-3 max-h-[380px] space-y-2.5 overflow-y-auto pr-1">
              {recentImprovements.map((imp) => (
                <div
                  key={imp.id}
                  className="rounded-xl border border-amber-200/70 bg-amber-50/40 p-3 text-xs"
                >
                  <div className="flex items-center justify-between gap-2 text-[11px] text-zinc-500">
                    <span>
                      {imp.languageFlag} {imp.scenarioTitle}
                    </span>
                    <button
                      type="button"
                      onClick={() => onSpeak(imp.better, imp.speechCode)}
                      className="rounded p-1 text-amber-700 hover:bg-amber-100"
                      title="Listen to natural phrasing"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="mt-1 text-zinc-400 line-through">{imp.original}</div>
                  <div className="mt-0.5 text-sm font-semibold text-emerald-900">{imp.better}</div>
                  <p className="mt-1 leading-relaxed text-zinc-600">{imp.reason}</p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Session History */}
      <section className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-2xs">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-zinc-900">Session History</h2>
            <p className="text-xs text-zinc-500">
              Review past recaps or jump back into any scenario for another round.
            </p>
          </div>
          <span className="text-xs font-medium text-zinc-500">
            {filteredSessions.length} {filteredSessions.length === 1 ? "session" : "sessions"}
          </span>
        </div>

        {filteredSessions.length === 0 ? (
          <div className="mt-4 flex flex-col items-center justify-center rounded-xl border border-dashed border-zinc-200 bg-zinc-50/50 p-10 text-center">
            <MessageSquare className="h-8 w-8 text-zinc-300" />
            <p className="mt-2 text-sm font-medium text-zinc-700">No completed roleplays yet</p>
            <p className="mt-1 text-xs text-zinc-500">
              Start a conversation and click &ldquo;Finish &amp; Recap&rdquo; to log your first session.
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <button
                type="button"
                onClick={onStartNewRoleplay}
                className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-900 px-4 py-2 text-xs font-semibold text-white hover:bg-zinc-800"
              >
                Start First Roleplay
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
              {isEmpty && (
                <button
                  type="button"
                  onClick={handleLoadDemo}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-4 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
                >
                  Load Demo Data
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="mt-4 space-y-2.5">
            {filteredSessions.map((session) => {
              const expanded = Boolean(expandedSessions[session.id]);
              const dateLabel = new Date(session.completedAt).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                hour: "numeric",
                minute: "2-digit",
              });

              return (
                <div
                  key={session.id}
                  className="rounded-xl border border-zinc-200/80 bg-[#f8f7f4]/50 p-4 transition hover:border-zinc-300"
                >
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div className="flex items-start gap-3">
                      <span className="mt-0.5 text-2xl leading-none">{session.languageFlag}</span>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-sm font-semibold text-zinc-900">
                            {session.scenarioTitle}
                          </h3>
                          <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-medium capitalize text-zinc-600 ring-1 ring-zinc-200/80">
                            {session.level}
                          </span>
                          <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-800">
                            +{session.xpEarned} XP
                          </span>
                        </div>
                        <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-zinc-500">
                          <span>{dateLabel}</span>
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {session.durationMinutes} min
                          </span>
                          <span>{session.userTurns} turns</span>
                          <span>{session.vocabulary.length} vocab</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedSessions((prev) => ({
                            ...prev,
                            [session.id]: !prev[session.id],
                          }))
                        }
                        className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-600 hover:bg-zinc-50"
                      >
                        {expanded ? "Hide recap" : "View recap"}
                        {expanded ? (
                          <ChevronUp className="h-3.5 w-3.5" />
                        ) : (
                          <ChevronDown className="h-3.5 w-3.5" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => onReplaySession(session)}
                        className="inline-flex items-center gap-1 rounded-lg bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-zinc-800"
                      >
                        Practice Again
                      </button>
                    </div>
                  </div>

                  {expanded && (
                    <div className="mt-3 space-y-3 border-t border-zinc-200/70 pt-3 text-xs">
                      <p className="leading-relaxed text-zinc-700">{session.summary}</p>
                      {session.strengths.length > 0 && (
                        <div>
                          <div className="mb-1 font-semibold text-zinc-500">Strengths</div>
                          <ul className="space-y-1 text-zinc-700">
                            {session.strengths.map((str, idx) => (
                              <li key={idx} className="flex items-start gap-1.5">
                                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                                <span>{str}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
