export type AIProvider = "gemini" | "ollama";

export type ProficiencyLevel = "beginner" | "intermediate" | "advanced";

export interface ProviderConfig {
  provider: AIProvider;
  geminiApiKey?: string;
  geminiModel?: string;
  ollamaBaseUrl?: string;
  ollamaModel?: string;
}

export interface LanguageOption {
  id: string;
  name: string;
  nativeName: string;
  flag: string;
  speechCode: string;
  usesRomanization?: boolean;
}

export interface Scenario {
  id: string;
  title: string;
  subtitle: string;
  icon: string;
  aiRole: string;
  userRole: string;
  setting: string;
  goals: string[];
  isCustom?: boolean;
}

export interface MessageFeedback {
  hasSuggestion: boolean;
  naturalVersion: string;
  explanation: string;
}

export interface ChatMessage {
  id: string;
  role: "assistant" | "user";
  content: string;
  translation?: string;
  romanization?: string;
  feedback?: MessageFeedback;
  createdAt: string;
}

export interface HintOption {
  text: string;
  romanization?: string;
  translation: string;
  tone: string;
}

export interface SessionRecap {
  summary: string;
  strengths: string[];
  improvements: Array<{
    original: string;
    better: string;
    reason: string;
  }>;
  vocabulary: Array<{
    term: string;
    romanization?: string;
    meaning: string;
  }>;
}

export interface ProviderStatus {
  defaultProvider: AIProvider;
  gemini: {
    configuredOnServer: boolean;
    defaultModel: string;
  };
  ollama: {
    reachable: boolean;
    baseUrl: string;
    defaultModel: string;
    availableModels: string[];
  };
}

export interface SavedSession {
  id: string;
  languageId: string;
  languageName: string;
  languageFlag: string;
  speechCode: string;
  level: ProficiencyLevel;
  scenarioId: string;
  scenarioTitle: string;
  completedAt: string;
  durationMinutes: number;
  userTurns: number;
  xpEarned: number;
  summary: string;
  strengths: string[];
  improvements: Array<{
    original: string;
    better: string;
    reason: string;
  }>;
  vocabulary: Array<{
    term: string;
    romanization?: string;
    meaning: string;
  }>;
  isSample?: boolean;
}

export interface VocabEntry {
  id: string;
  term: string;
  romanization?: string;
  meaning: string;
  languageId: string;
  languageName: string;
  languageFlag: string;
  speechCode: string;
  scenarioTitle: string;
  mastered: boolean;
  addedAt: string;
  isSample?: boolean;
}

export interface DashboardData {
  sessions: SavedSession[];
  vocabulary: VocabEntry[];
  dailyGoalXp: number;
  hasSampleData: boolean;
}

export interface StreakStats {
  currentStreak: number;
  longestStreak: number;
  practicedToday: boolean;
}

export interface DailyActivityPoint {
  dateKey: string;
  shortDay: string;
  fullLabel: string;
  xp: number;
  turns: number;
  sessionsCount: number;
}

export interface HeatmapDay {
  dateKey: string;
  fullLabel: string;
  xp: number;
  sessionsCount: number;
  intensity: 0 | 1 | 2 | 3 | 4;
}

export interface LanguageStat {
  languageId: string;
  languageName: string;
  languageFlag: string;
  sessionsCount: number;
  totalXp: number;
  vocabCount: number;
  sharePercent: number;
}
