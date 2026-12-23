import {
  DailyActivityPoint,
  DashboardData,
  HeatmapDay,
  LanguageOption,
  LanguageStat,
  ProficiencyLevel,
  SavedSession,
  Scenario,
  SessionRecap,
  StreakStats,
  VocabEntry,
} from "./types";

const DASHBOARD_STORAGE_KEY = "language-helper-dashboard-v1";

/**
 * Format a Date object into a local YYYY-MM-DD key so timezone shifts never move a session to another day.
 */
export function toLocalDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function daysAgoIso(daysAgo: number, hour = 19, minute = 15): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

function addDays(base: Date, offset: number): Date {
  const copy = new Date(base);
  copy.setDate(copy.getDate() + offset);
  return copy;
}

export function createSampleDashboardData(): DashboardData {
  const sessions: SavedSession[] = [
    {
      id: "sample-session-1",
      languageId: "spanish",
      languageName: "Spanish",
      languageFlag: "🇪🇸",
      speechCode: "es-ES",
      level: "beginner",
      scenarioId: "cafe",
      scenarioTitle: "Ordering at a Café",
      completedAt: daysAgoIso(0, 9, 30),
      durationMinutes: 6,
      userTurns: 5,
      xpEarned: 69,
      summary:
        "You ordered an iced oat latte smoothly and asked politely about freshly baked pastries.",
      strengths: [
        "Used polite conditional phrasing with '¿Me podría dar...?'",
        "Confirmed the total price naturally before paying.",
      ],
      improvements: [
        {
          original: "Quiero un café con leche frío, por favor.",
          better: "¿Me puede poner un café con leche con hielo, por favor?",
          reason:
            "In Spain and many cafés, '¿Me puede poner...?' sounds warmer and more natural than 'Quiero'.",
        },
      ],
      vocabulary: [
        { term: "con hielo", meaning: "iced / with ice" },
        { term: "para llevar", meaning: "to go / takeaway" },
        { term: "¿Cuánto es?", meaning: "How much is it?" },
      ],
      isSample: true,
    },
    {
      id: "sample-session-2",
      languageId: "japanese",
      languageName: "Japanese",
      languageFlag: "🇯🇵",
      speechCode: "ja-JP",
      level: "beginner",
      scenarioId: "hotel",
      scenarioTitle: "Hotel Front Desk",
      completedAt: daysAgoIso(1, 20, 10),
      durationMinutes: 7,
      userTurns: 4,
      xpEarned: 61,
      summary:
        "You checked into your hotel room, confirmed breakfast hours, and asked for a dinner spot nearby.",
      strengths: [
        "Maintained polite '-masu' endings consistently throughout the check-in.",
        "Confirmed your reservation name clearly.",
      ],
      improvements: [
        {
          original: "Wi-Fiのパスワードは何ですか。",
          better: "Wi-Fiのパスワードを教えていただけますか。",
          reason:
            "Using '教えていただけますか' (could you tell me) is much more polite at a hotel reception desk.",
        },
      ],
      vocabulary: [
        { term: "予約", romanization: "yoyaku", meaning: "reservation" },
        { term: "朝食", romanization: "chōshoku", meaning: "breakfast" },
        { term: "おすすめ", romanization: "osusume", meaning: "recommendation" },
      ],
      isSample: true,
    },
    {
      id: "sample-session-3",
      languageId: "french",
      languageName: "French",
      languageFlag: "🇫🇷",
      speechCode: "fr-FR",
      level: "intermediate",
      scenarioId: "interview",
      scenarioTitle: "Job Interview",
      completedAt: daysAgoIso(2, 18, 45),
      durationMinutes: 9,
      userTurns: 6,
      xpEarned: 77,
      summary:
        "You introduced your project background clearly and asked thoughtful questions about the team workflow.",
      strengths: [
        "Used 'vous' consistently and transitioned smoothly between past projects.",
        "Asked an insightful closing question about team collaboration.",
      ],
      improvements: [
        {
          original: "J'ai travaillé sur beaucoup de projets web.",
          better: "J'ai eu l'occasion de mener plusieurs projets web.",
          reason:
            "'Mener plusieurs projets' (lead/carry out several projects) sounds stronger in an interview setting.",
        },
      ],
      vocabulary: [
        { term: "l'expérience professionnelle", meaning: "work experience" },
        { term: "en équipe", meaning: "as a team" },
        { term: "disponible", meaning: "available" },
      ],
      isSample: true,
    },
    {
      id: "sample-session-4",
      languageId: "spanish",
      languageName: "Spanish",
      languageFlag: "🇪🇸",
      speechCode: "es-ES",
      level: "beginner",
      scenarioId: "airport",
      scenarioTitle: "Airport Check-in",
      completedAt: daysAgoIso(3, 17, 20),
      durationMinutes: 6,
      userTurns: 5,
      xpEarned: 66,
      summary:
        "You checked your suitcase, requested a window seat, and verified your boarding gate on time.",
      strengths: [
        "Answered the baggage weight question without hesitating.",
        "Verified the gate number accurately.",
      ],
      improvements: [
        {
          original: "Quiero sentarme cerca de la ventana.",
          better: "¿Tendría un asiento de ventanilla disponible?",
          reason:
            "'Asiento de ventanilla' is the standard aviation phrase for a window seat.",
        },
      ],
      vocabulary: [
        { term: "tarjeta de embarque", meaning: "boarding pass" },
        { term: "puerta de embarque", meaning: "boarding gate" },
      ],
      isSample: true,
    },
    {
      id: "sample-session-5",
      languageId: "japanese",
      languageName: "Japanese",
      languageFlag: "🇯🇵",
      speechCode: "ja-JP",
      level: "beginner",
      scenarioId: "friend",
      scenarioTitle: "Making a New Friend",
      completedAt: daysAgoIso(5, 21, 0),
      durationMinutes: 5,
      userTurns: 4,
      xpEarned: 58,
      summary:
        "You talked about your weekend hobbies and suggested grabbing ramen together next week.",
      strengths: [
        "Switched comfortably to friendly casual phrasing after introductions.",
      ],
      improvements: [
        {
          original: "週末に映画を見ることが好きです。",
          better: "週末はよく映画を観ます。",
          reason:
            "Describing what you often do ('よく〜ます') sounds more conversational than translating 'I like to watch'.",
        },
      ],
      vocabulary: [
        { term: "趣味", romanization: "shumi", meaning: "hobby" },
        { term: "また今度", romanization: "mata kondo", meaning: "next time / sometime soon" },
      ],
      isSample: true,
    },
    {
      id: "sample-session-6",
      languageId: "french",
      languageName: "French",
      languageFlag: "🇫🇷",
      speechCode: "fr-FR",
      level: "intermediate",
      scenarioId: "cafe",
      scenarioTitle: "Ordering at a Café",
      completedAt: daysAgoIso(8, 11, 15),
      durationMinutes: 5,
      userTurns: 4,
      xpEarned: 58,
      summary:
        "Quick warm-up ordering a croissant and espresso at a terrace table.",
      strengths: [
        "Included 'Bonjour' before ordering, which is essential in French cafés.",
      ],
      improvements: [],
      vocabulary: [
        { term: "l'addition", meaning: "the bill / check" },
        { term: "en terrasse", meaning: "on the patio / outside" },
      ],
      isSample: true,
    },
  ];

  const vocabulary: VocabEntry[] = [
    {
      id: "sample-vocab-1",
      term: "¿Me podría dar...?",
      meaning: "Could you give me...?",
      languageId: "spanish",
      languageName: "Spanish",
      languageFlag: "🇪🇸",
      speechCode: "es-ES",
      scenarioTitle: "Ordering at a Café",
      mastered: true,
      addedAt: daysAgoIso(0, 9, 30),
      isSample: true,
    },
    {
      id: "sample-vocab-2",
      term: "para llevar",
      meaning: "to go / takeaway",
      languageId: "spanish",
      languageName: "Spanish",
      languageFlag: "🇪🇸",
      speechCode: "es-ES",
      scenarioTitle: "Ordering at a Café",
      mastered: true,
      addedAt: daysAgoIso(0, 9, 30),
      isSample: true,
    },
    {
      id: "sample-vocab-3",
      term: "tarjeta de embarque",
      meaning: "boarding pass",
      languageId: "spanish",
      languageName: "Spanish",
      languageFlag: "🇪🇸",
      speechCode: "es-ES",
      scenarioTitle: "Airport Check-in",
      mastered: false,
      addedAt: daysAgoIso(3, 17, 20),
      isSample: true,
    },
    {
      id: "sample-vocab-4",
      term: "asiento de ventanilla",
      meaning: "window seat",
      languageId: "spanish",
      languageName: "Spanish",
      languageFlag: "🇪🇸",
      speechCode: "es-ES",
      scenarioTitle: "Airport Check-in",
      mastered: false,
      addedAt: daysAgoIso(3, 17, 20),
      isSample: true,
    },
    {
      id: "sample-vocab-5",
      term: "予約",
      romanization: "yoyaku",
      meaning: "reservation",
      languageId: "japanese",
      languageName: "Japanese",
      languageFlag: "🇯🇵",
      speechCode: "ja-JP",
      scenarioTitle: "Hotel Front Desk",
      mastered: true,
      addedAt: daysAgoIso(1, 20, 10),
      isSample: true,
    },
    {
      id: "sample-vocab-6",
      term: "朝食",
      romanization: "chōshoku",
      meaning: "breakfast",
      languageId: "japanese",
      languageName: "Japanese",
      languageFlag: "🇯🇵",
      speechCode: "ja-JP",
      scenarioTitle: "Hotel Front Desk",
      mastered: false,
      addedAt: daysAgoIso(1, 20, 10),
      isSample: true,
    },
    {
      id: "sample-vocab-7",
      term: "おすすめ",
      romanization: "osusume",
      meaning: "recommendation",
      languageId: "japanese",
      languageName: "Japanese",
      languageFlag: "🇯🇵",
      speechCode: "ja-JP",
      scenarioTitle: "Hotel Front Desk",
      mastered: true,
      addedAt: daysAgoIso(1, 20, 10),
      isSample: true,
    },
    {
      id: "sample-vocab-8",
      term: "また今度",
      romanization: "mata kondo",
      meaning: "next time / sometime soon",
      languageId: "japanese",
      languageName: "Japanese",
      languageFlag: "🇯🇵",
      speechCode: "ja-JP",
      scenarioTitle: "Making a New Friend",
      mastered: false,
      addedAt: daysAgoIso(5, 21, 0),
      isSample: true,
    },
    {
      id: "sample-vocab-9",
      term: "l'expérience professionnelle",
      meaning: "work experience",
      languageId: "french",
      languageName: "French",
      languageFlag: "🇫🇷",
      speechCode: "fr-FR",
      scenarioTitle: "Job Interview",
      mastered: false,
      addedAt: daysAgoIso(2, 18, 45),
      isSample: true,
    },
    {
      id: "sample-vocab-10",
      term: "l'addition",
      meaning: "the bill / check",
      languageId: "french",
      languageName: "French",
      languageFlag: "🇫🇷",
      speechCode: "fr-FR",
      scenarioTitle: "Ordering at a Café",
      mastered: true,
      addedAt: daysAgoIso(8, 11, 15),
      isSample: true,
    },
    {
      id: "sample-vocab-11",
      term: "en terrasse",
      meaning: "on the patio / outside",
      languageId: "french",
      languageName: "French",
      languageFlag: "🇫🇷",
      speechCode: "fr-FR",
      scenarioTitle: "Ordering at a Café",
      mastered: false,
      addedAt: daysAgoIso(8, 11, 15),
      isSample: true,
    },
  ];

  return {
    sessions,
    vocabulary,
    dailyGoalXp: 60,
    hasSampleData: true,
  };
}

export function saveDashboardData(data: DashboardData): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(DASHBOARD_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadDashboardData(): DashboardData {
  if (typeof window === "undefined") {
    return { sessions: [], vocabulary: [], dailyGoalXp: 60, hasSampleData: false };
  }

  try {
    const raw = localStorage.getItem(DASHBOARD_STORAGE_KEY);
    if (!raw) {
      return { sessions: [], vocabulary: [], dailyGoalXp: 60, hasSampleData: false };
    }

    const parsed = JSON.parse(raw) as Partial<DashboardData>;
    if (!Array.isArray(parsed.sessions) || !Array.isArray(parsed.vocabulary)) {
      return { sessions: [], vocabulary: [], dailyGoalXp: 60, hasSampleData: false };
    }

    return {
      sessions: parsed.sessions,
      vocabulary: parsed.vocabulary,
      dailyGoalXp:
        typeof parsed.dailyGoalXp === "number" && parsed.dailyGoalXp > 0
          ? parsed.dailyGoalXp
          : 60,
      hasSampleData: Boolean(parsed.hasSampleData),
    };
  } catch {
    return { sessions: [], vocabulary: [], dailyGoalXp: 60, hasSampleData: false };
  }
}

export function clearSampleData(current: DashboardData): DashboardData {
  const next: DashboardData = {
    sessions: current.sessions.filter((s) => !s.isSample),
    vocabulary: current.vocabulary.filter((v) => !v.isSample),
    dailyGoalXp: current.dailyGoalXp,
    hasSampleData: false,
  };
  saveDashboardData(next);
  return next;
}

export function resetDashboardData(mode: "empty" | "sample", current?: DashboardData): DashboardData {
  const next: DashboardData =
    mode === "sample"
      ? createSampleDashboardData()
      : { sessions: [], vocabulary: [], dailyGoalXp: 60, hasSampleData: false };
  if (mode === "sample" && current) {
    next.sessions.push(...current.sessions.filter(s => !s.isSample));
    next.vocabulary.push(...current.vocabulary.filter(v => !v.isSample));
    next.dailyGoalXp = current.dailyGoalXp;
  }
  saveDashboardData(next);
  return next;
}

export function recordCompletedSession(
  current: DashboardData,
  input: {
    language: LanguageOption;
    level: ProficiencyLevel;
    scenario: Scenario;
    userTurns: number;
    durationMinutes: number;
    recap: SessionRecap;
  }
): { next: DashboardData; xpEarned: number; savedSession: SavedSession } {
  const nowIso = new Date().toISOString();
  const xpEarned = 20 + input.userTurns * 8 + input.recap.vocabulary.length * 3;

  const savedSession: SavedSession = {
    id: `session-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    languageId: input.language.id,
    languageName: input.language.name,
    languageFlag: input.language.flag,
    speechCode: input.language.speechCode,
    level: input.level,
    scenarioId: input.scenario.id,
    scenarioTitle: input.scenario.title,
    completedAt: nowIso,
    durationMinutes: Math.max(1, input.durationMinutes),
    userTurns: input.userTurns,
    xpEarned,
    summary: input.recap.summary,
    strengths: input.recap.strengths,
    improvements: input.recap.improvements,
    vocabulary: input.recap.vocabulary,
    isSample: false,
  };

  const existingKeys = new Set(
    current.vocabulary.map((v) => `${v.languageId}:${v.term.trim().toLowerCase()}`)
  );

  const newVocab: VocabEntry[] = [];
  for (const item of input.recap.vocabulary) {
    const cleanTerm = item.term.trim();
    if (!cleanTerm) continue;
    const dedupeKey = `${input.language.id}:${cleanTerm.toLowerCase()}`;
    if (existingKeys.has(dedupeKey)) continue;
    existingKeys.add(dedupeKey);

    newVocab.push({
      id: `vocab-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      term: cleanTerm,
      romanization: item.romanization?.trim() || undefined,
      meaning: item.meaning.trim(),
      languageId: input.language.id,
      languageName: input.language.name,
      languageFlag: input.language.flag,
      speechCode: input.language.speechCode,
      scenarioTitle: input.scenario.title,
      mastered: false,
      addedAt: nowIso,
      isSample: false,
    });
  }

  const next: DashboardData = {
    ...current,
    sessions: [savedSession, ...current.sessions],
    vocabulary: [...newVocab, ...current.vocabulary],
  };

  saveDashboardData(next);
  return { next, xpEarned, savedSession };
}

export function computeStreak(sessions: SavedSession[]): StreakStats {
  if (sessions.length === 0) {
    return { currentStreak: 0, longestStreak: 0, practicedToday: false };
  }

  const uniqueKeys = new Set(sessions.map((s) => toLocalDateKey(new Date(s.completedAt))));
  const today = new Date();
  const todayKey = toLocalDateKey(today);
  const yesterdayKey = toLocalDateKey(addDays(today, -1));
  const practicedToday = uniqueKeys.has(todayKey);

  // Current streak counts back from today (if practiced today) or yesterday (if streak still alive)
  let currentStreak = 0;
  if (practicedToday || uniqueKeys.has(yesterdayKey)) {
    let cursor = practicedToday ? today : addDays(today, -1);
    while (uniqueKeys.has(toLocalDateKey(cursor))) {
      currentStreak += 1;
      cursor = addDays(cursor, -1);
    }
  }

  // Longest streak across all unique session days
  const sortedKeys = Array.from(uniqueKeys).sort();
  let longestStreak = 0;
  let run = 0;
  let prevDate: Date | null = null;

  for (const key of sortedKeys) {
    const [y, m, d] = key.split("-").map(Number);
    const current = new Date(y, m - 1, d);
    if (prevDate && toLocalDateKey(addDays(prevDate, 1)) === key) {
      run += 1;
    } else {
      run = 1;
    }
    if (run > longestStreak) longestStreak = run;
    prevDate = current;
  }

  return { currentStreak, longestStreak, practicedToday };
}

export function computeTodayXp(sessions: SavedSession[]): number {
  const todayKey = toLocalDateKey(new Date());
  return sessions.reduce((total, s) => {
    return toLocalDateKey(new Date(s.completedAt)) === todayKey ? total + s.xpEarned : total;
  }, 0);
}

export function computeWeeklyActivity(sessions: SavedSession[]): DailyActivityPoint[] {
  const today = new Date();
  const byDay = new Map<string, { xp: number; turns: number; sessionsCount: number }>();

  for (const s of sessions) {
    const key = toLocalDateKey(new Date(s.completedAt));
    const prev = byDay.get(key) ?? { xp: 0, turns: 0, sessionsCount: 0 };
    byDay.set(key, {
      xp: prev.xp + s.xpEarned,
      turns: prev.turns + s.userTurns,
      sessionsCount: prev.sessionsCount + 1,
    });
  }

  const points: DailyActivityPoint[] = [];
  for (let offset = 6; offset >= 0; offset -= 1) {
    const day = addDays(today, -offset);
    const key = toLocalDateKey(day);
    const stats = byDay.get(key) ?? { xp: 0, turns: 0, sessionsCount: 0 };
    points.push({
      dateKey: key,
      shortDay: day.toLocaleDateString("en-US", { weekday: "short" }),
      fullLabel: day.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      xp: stats.xp,
      turns: stats.turns,
      sessionsCount: stats.sessionsCount,
    });
  }

  return points;
}

export function computeHeatmapDays(sessions: SavedSession[], days = 28): HeatmapDay[] {
  const today = new Date();
  const byDay = new Map<string, { xp: number; sessionsCount: number }>();

  for (const s of sessions) {
    const key = toLocalDateKey(new Date(s.completedAt));
    const prev = byDay.get(key) ?? { xp: 0, sessionsCount: 0 };
    byDay.set(key, {
      xp: prev.xp + s.xpEarned,
      sessionsCount: prev.sessionsCount + 1,
    });
  }

  const result: HeatmapDay[] = [];
  for (let offset = days - 1; offset >= 0; offset -= 1) {
    const day = addDays(today, -offset);
    const key = toLocalDateKey(day);
    const stats = byDay.get(key) ?? { xp: 0, sessionsCount: 0 };

    let intensity: 0 | 1 | 2 | 3 | 4 = 0;
    if (stats.xp >= 110) intensity = 4;
    else if (stats.xp >= 70) intensity = 3;
    else if (stats.xp >= 40) intensity = 2;
    else if (stats.xp > 0) intensity = 1;

    result.push({
      dateKey: key,
      fullLabel: day.toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
      }),
      xp: stats.xp,
      sessionsCount: stats.sessionsCount,
      intensity,
    });
  }

  return result;
}

export function computeLanguageBreakdown(
  sessions: SavedSession[],
  vocabulary: VocabEntry[]
): LanguageStat[] {
  const map = new Map<string, LanguageStat>();
  let grandTotalXp = 0;

  for (const s of sessions) {
    grandTotalXp += s.xpEarned;
    const existing = map.get(s.languageId) ?? {
      languageId: s.languageId,
      languageName: s.languageName,
      languageFlag: s.languageFlag,
      sessionsCount: 0,
      totalXp: 0,
      vocabCount: 0,
      sharePercent: 0,
    };
    existing.sessionsCount += 1;
    existing.totalXp += s.xpEarned;
    map.set(s.languageId, existing);
  }

  for (const v of vocabulary) {
    const existing = map.get(v.languageId) ?? {
      languageId: v.languageId,
      languageName: v.languageName,
      languageFlag: v.languageFlag,
      sessionsCount: 0,
      totalXp: 0,
      vocabCount: 0,
      sharePercent: 0,
    };
    existing.vocabCount += 1;
    map.set(v.languageId, existing);
  }

  return Array.from(map.values())
    .map((stat) => ({
      ...stat,
      sharePercent: grandTotalXp > 0 ? Math.round((stat.totalXp / grandTotalXp) * 100) : 0,
    }))
    .sort((a, b) => b.totalXp - a.totalXp || b.vocabCount - a.vocabCount);
}
