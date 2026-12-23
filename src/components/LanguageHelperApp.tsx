"use client";

import { request } from "@/lib/request";
import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  Cloud,
  Cpu,
  Globe2,
  LayoutDashboard,
  MessageSquare,
  Settings2,
} from "lucide-react";
import { loadDashboardData, recordCompletedSession } from "@/lib/dashboard-storage";
import { LANGUAGES, SCENARIOS } from "@/lib/scenarios";
import {
  ChatMessage,
  DashboardData,
  HintOption,
  LanguageOption,
  MessageFeedback,
  ProficiencyLevel,
  ProviderConfig,
  ProviderStatus,
  SavedSession,
  Scenario,
  SessionRecap,
} from "@/lib/types";
import { DashboardView } from "./DashboardView";
import { SetupView } from "./SetupView";
import { ChatView } from "./ChatView";
import { SettingsModal } from "./SettingsModal";
import { RecapModal } from "./RecapModal";

const STORAGE_KEY = "language-helper-provider-config-v1";

function createId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function LanguageHelperApp() {
  const [view, setView] = useState<"dashboard" | "setup" | "chat">("setup");
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);

  const [language, setLanguage] = useState<LanguageOption>(LANGUAGES[0]);
  const [level, setLevel] = useState<ProficiencyLevel>("beginner");
  const [scenario, setScenario] = useState<Scenario>(SCENARIOS[0]);

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loadingReply, setLoadingReply] = useState(false);
  const [hints, setHints] = useState<HintOption[]>([]);
  const [loadingHints, setLoadingHints] = useState(false);

  const [sessionStartedAt, setSessionStartedAt] = useState<number | null>(null);
  const [sessionRecorded, setSessionRecorded] = useState(false);
  const [lastXpEarned, setLastXpEarned] = useState<number | undefined>(undefined);

  const [recapOpen, setRecapOpen] = useState(false);
  const [recap, setRecap] = useState<SessionRecap | null>(null);
  const [loadingRecap, setLoadingRecap] = useState(false);

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [status, setStatus] = useState<ProviderStatus | null>(null);
  const [providerConfig, setProviderConfig] = useState<ProviderConfig>({
    provider: "gemini",
    geminiModel: "gemini-2.5-flash",
    ollamaBaseUrl: "http://127.0.0.1:11434",
    ollamaModel: "llama3.2",
  });

  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  const refreshStatus = useCallback(async (ollamaBaseUrl?: string) => {
    try {
      const qs = ollamaBaseUrl ? `?ollamaBaseUrl=${encodeURIComponent(ollamaBaseUrl)}` : "";
      const res = await request(`/api/status${qs}`);
      if (!res.ok) return;
      const data = (await res.json()) as ProviderStatus;
      setStatus(data);

      // If no saved config yet and Ollama is running while Gemini isn't configured on server, gently default to Ollama
      setProviderConfig((prev) => {
        const hasSaved = typeof window !== "undefined" && Boolean(localStorage.getItem(STORAGE_KEY));
        if (hasSaved) return prev;
        if (!data.gemini.configuredOnServer && data.ollama.reachable) {
          return {
            ...prev,
            provider: "ollama",
            ollamaBaseUrl: data.ollama.baseUrl,
            ollamaModel: data.ollama.availableModels[0] || data.ollama.defaultModel,
          };
        }
        return {
          ...prev,
          provider: data.defaultProvider,
          geminiModel: data.gemini.defaultModel,
          ollamaBaseUrl: data.ollama.baseUrl,
          ollamaModel: data.ollama.availableModels[0] || data.ollama.defaultModel,
        };
      });
    } catch {
      // Ignore status fetch errors
    }
  }, []);

  useEffect(() => {
    setDashboardData(loadDashboardData());

    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as ProviderConfig;
        delete parsed.geminiApiKey;
        if (process.env.NEXT_PUBLIC_PAGES) parsed.provider = "gemini";
        localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
        setProviderConfig((prev) => ({ ...prev, ...parsed }));
        void refreshStatus(parsed.ollamaBaseUrl);
        return;
      }
    } catch {
      // Ignore invalid storage
    }
    void refreshStatus();
  }, [refreshStatus]);

  const handleSaveConfig = (next: ProviderConfig) => {
    setProviderConfig(next);
    setErrorBanner(null);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...next, geminiApiKey: undefined }));
    } catch {
      // Ignore storage quota errors
    }
    void refreshStatus(next.ollamaBaseUrl);
  };

  const handleSpeak = useCallback(
    (text: string, speechCodeOverride?: string) => {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = speechCodeOverride ?? language.speechCode;
      utterance.rate = level === "beginner" ? 0.9 : 1.0;
      window.speechSynthesis.speak(utterance);
    },
    [language.speechCode, level]
  );

  const requestRoleplayTurn = async (
    activeScenario: Scenario,
    history: ChatMessage[],
    activeLanguage: LanguageOption = language,
    activeLevel: ProficiencyLevel = level
  ): Promise<{
    reply: string;
    translation: string;
    romanization: string;
    feedback: MessageFeedback;
  }> => {
    const res = await request("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        language: activeLanguage,
        level: activeLevel,
        scenario: activeScenario,
        messages: history,
        providerConfig,
      }),
    });

    const data = (await res.json()) as {
      reply?: string;
      translation?: string;
      romanization?: string;
      feedback?: MessageFeedback;
      error?: string;
    };

    if (!res.ok || !data.reply) {
      throw new Error(data.error || "Could not get a reply from the AI tutor.");
    }

    return {
      reply: data.reply,
      translation: data.translation || "",
      romanization: data.romanization || "",
      feedback: data.feedback || {
        hasSuggestion: false,
        naturalVersion: "",
        explanation: "",
      },
    };
  };

  const startSession = async (
    scenarioToStart: Scenario,
    languageOverride?: LanguageOption,
    levelOverride?: ProficiencyLevel
  ) => {
    if (process.env.NEXT_PUBLIC_PAGES && !providerConfig.geminiApiKey?.trim()) {
      setSettingsOpen(true);
      return;
    }
    const targetLanguage = languageOverride ?? language;
    const targetLevel = levelOverride ?? level;

    setErrorBanner(null);
    setLanguage(targetLanguage);
    setLevel(targetLevel);
    setScenario(scenarioToStart);
    setMessages([]);
    setHints([]);
    setRecap(null);
    setRecapOpen(false);
    setSessionRecorded(false);
    setLastXpEarned(undefined);
    setLoadingReply(true);

    try {
      const opening = await requestRoleplayTurn(
        scenarioToStart,
        [],
        targetLanguage,
        targetLevel
      );
      const assistantMsg: ChatMessage = {
        id: createId(),
        role: "assistant",
        content: opening.reply,
        translation: opening.translation,
        romanization: opening.romanization,
        createdAt: new Date().toISOString(),
      };
      setMessages([assistantMsg]);
      setSessionStartedAt(Date.now());
      setView("chat");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to start roleplay.";
      setErrorBanner(msg);
      if (msg.toLowerCase().includes("api key") || msg.toLowerCase().includes("ollama")) {
        setSettingsOpen(true);
      }
    } finally {
      setLoadingReply(false);
    }
  };

  const handleSendMessage = async (text: string) => {
    setErrorBanner(null);
    setSessionRecorded(false);
    const userMsg: ChatMessage = {
      id: createId(),
      role: "user",
      content: text,
      createdAt: new Date().toISOString(),
    };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setLoadingReply(true);

    try {
      const turn = await requestRoleplayTurn(scenario, nextHistory);
      const assistantMsg: ChatMessage = {
        id: createId(),
        role: "assistant",
        content: turn.reply,
        translation: turn.translation,
        romanization: turn.romanization,
        createdAt: new Date().toISOString(),
      };

      setMessages((prev) =>
        prev
          .map((m) => (m.id === userMsg.id ? { ...m, feedback: turn.feedback } : m))
          .concat(assistantMsg)
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to send message.";
      setErrorBanner(msg);
    } finally {
      setLoadingReply(false);
    }
  };

  const handleRequestHints = async () => {
    setErrorBanner(null);
    setLoadingHints(true);
    try {
      const res = await request("/api/hint", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          language,
          level,
          scenario,
          messages,
          providerConfig,
        }),
      });
      const data = (await res.json()) as { hints?: HintOption[]; error?: string };
      if (!res.ok) {
        throw new Error(data.error || "Could not load hints.");
      }
      setHints(data.hints ?? []);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to load hints.";
      setErrorBanner(msg);
    } finally {
      setLoadingHints(false);
    }
  };

  const handleFinishSession = async () => {
    setErrorBanner(null);
    setRecapOpen(true);
    setLoadingRecap(true);
    setRecap(null);

    try {
      const res = await request("/api/recap", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          language,
          level,
          scenario,
          messages,
          providerConfig,
        }),
      });
      const data = (await res.json()) as SessionRecap & { error?: string };
      if (!res.ok) {
        throw new Error(data.error || "Could not generate recap.");
      }
      setRecap(data);

      if (!sessionRecorded && dashboardData) {
        const userTurns = messages.filter((m) => m.role === "user").length;
        const durationMinutes = sessionStartedAt
          ? Math.max(1, Math.round((Date.now() - sessionStartedAt) / 60000))
          : Math.max(1, userTurns);

        const recorded = recordCompletedSession(dashboardData, {
          language,
          level,
          scenario,
          userTurns,
          durationMinutes,
          recap: data,
        });
        setDashboardData(recorded.next);
        setLastXpEarned(recorded.xpEarned);
        setSessionRecorded(true);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to generate recap.";
      setErrorBanner(msg);
      setRecapOpen(false);
    } finally {
      setLoadingRecap(false);
    }
  };

  const handleReplaySession = (saved: SavedSession) => {
    const matchedLanguage =
      LANGUAGES.find((l) => l.id === saved.languageId) ?? LANGUAGES[0];
    const matchedScenario: Scenario =
      SCENARIOS.find((s) => s.id === saved.scenarioId) ?? {
        id: saved.scenarioId,
        title: saved.scenarioTitle,
        subtitle: "Replayed roleplay",
        icon: "Wand2",
        aiRole: "a friendly local conversation partner",
        userRole: "yourself practicing real-world conversation",
        setting: `Practicing "${saved.scenarioTitle}" in ${matchedLanguage.name}.`,
        goals: [
          "Greet your partner and open the conversation",
          "Ask a follow-up question in character",
          "Wrap up the conversation naturally",
        ],
        isCustom: true,
      };

    setLanguage(matchedLanguage);
    setLevel(saved.level);
    setScenario(matchedScenario);
    void startSession(matchedScenario, matchedLanguage, saved.level);
  };

  const providerLabel =
    providerConfig.provider === "gemini"
      ? `Gemini (${providerConfig.geminiModel || "gemini-2.5-flash"})`
      : `Ollama (${providerConfig.ollamaModel || "llama3.2"})`;

  const hasActiveChat = messages.length > 0;

  return (
    <div className="min-h-screen bg-[#f8f7f4]">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-zinc-200/80 bg-[#f8f7f4]">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-4 sm:gap-6">
            <button
              type="button"
              aria-label="Language Helper dashboard" onClick={() => setView("dashboard")}
              className="flex items-center gap-2.5 text-left"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-zinc-900 text-white">
                <Globe2 className="h-5 w-5" />
              </div>
              <div className="hidden sm:block">
                <div className="text-sm font-bold tracking-tight text-zinc-900">Language Helper</div>
                <div className="text-[11px] text-zinc-500">AI Roleplay Tutor</div>
              </div>
            </button>

            <nav className="inline-flex items-center gap-1 rounded-xl border border-zinc-200/90 bg-white p-1">
              <button
                type="button"
                onClick={() => setView("dashboard")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  view === "dashboard"
                    ? "bg-zinc-900 text-white"
                    : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900"
                }`}
              >
                <LayoutDashboard className="h-3.5 w-3.5" />
                Dashboard
              </button>
              <button
                type="button"
                onClick={() => setView(hasActiveChat ? "chat" : "setup")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  view === "setup" || view === "chat"
                    ? "bg-zinc-900 text-white"
                    : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900"
                }`}
              >
                <MessageSquare className="h-3.5 w-3.5" />
                Roleplay
                {hasActiveChat && (
                  <span
                    className="h-1.5 w-1.5 rounded-full bg-emerald-500"
                    title="Active conversation"
                  />
                )}
              </button>
            </nav>
          </div>

          <button
            type="button"
            aria-label="AI settings" onClick={() => setSettingsOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 shadow-2xs transition hover:border-zinc-300 hover:bg-zinc-50"
          >
            {providerConfig.provider === "gemini" ? (
              <Cloud className="h-3.5 w-3.5 text-emerald-600" />
            ) : (
              <Cpu className="h-3.5 w-3.5 text-indigo-600" />
            )}
            <span className="max-w-[140px] truncate sm:max-w-[170px]">{providerLabel}</span>
            <Settings2 className="h-3.5 w-3.5 text-zinc-400" />
          </button>
        </div>
      </header>

      {/* Error banner */}
      {errorBanner && (
        <div className="mx-auto max-w-5xl px-4 pt-4 sm:px-6">
          <div className="flex items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800">
            <div className="flex items-start gap-2">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
              <span role="alert">{errorBanner}</span>
            </div>
            <button
              type="button"
              onClick={() => setErrorBanner(null)}
              className="font-semibold text-red-700 hover:underline"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main>
        {view === "dashboard" ? (
          dashboardData ? (
            <DashboardView
              data={dashboardData}
              onUpdateData={setDashboardData}
              onStartNewRoleplay={() => setView("setup")}
              onReplaySession={handleReplaySession}
              onSpeak={handleSpeak}
            />
          ) : (
            <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
              <div className="h-44 animate-pulse rounded-2xl border border-zinc-200 bg-white/70" />
            </div>
          )
        ) : view === "setup" ? (
          <SetupView
            selectedLanguage={language}
            onSelectLanguage={setLanguage}
            selectedLevel={level}
            onSelectLevel={setLevel}
            selectedScenario={scenario}
            onSelectScenario={setScenario}
            onStart={(sc) => void startSession(sc)}
            starting={loadingReply}
          />
        ) : (
          <ChatView
            language={language}
            level={level}
            scenario={scenario}
            messages={messages}
            loadingReply={loadingReply}
            hints={hints}
            loadingHints={loadingHints}
            onSendMessage={handleSendMessage}
            onRequestHints={handleRequestHints}
            onClearHints={() => setHints([])}
            onFinishSession={handleFinishSession}
            onBackToSetup={() => setView("setup")}
            onSpeak={handleSpeak}
          />
        )}
      </main>

      {/* Modals */}
      {settingsOpen && <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        config={providerConfig}
        onSave={handleSaveConfig}
        status={status}
        onRefreshStatus={refreshStatus}
      />}

      <RecapModal
        open={recapOpen}
        recap={recap}
        loading={loadingRecap}
        language={language}
        scenario={scenario}
        xpEarned={lastXpEarned}
        onClose={() => setRecapOpen(false)}
        onPracticeAgain={() => void startSession(scenario)}
        onNewScenario={() => {
          setRecapOpen(false);
          setView("setup");
        }}
        onViewDashboard={() => {
          setRecapOpen(false);
          setView("dashboard");
        }}
        onSpeak={handleSpeak}
      />
    </div>
  );
}
