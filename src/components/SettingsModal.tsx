"use client";

import { useState } from "react";
import { CheckCircle2, Cloud, Cpu, ExternalLink, RefreshCw, X, AlertCircle } from "lucide-react";
import { AIProvider, ProviderConfig, ProviderStatus } from "@/lib/types";

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  config: ProviderConfig;
  onSave: (next: ProviderConfig) => void;
  status: ProviderStatus | null;
  onRefreshStatus: (ollamaBaseUrl?: string) => Promise<void>;
}

const GEMINI_MODELS = [
  "gemini-2.5-flash",
  "gemini-2.5-flash-lite",
  "gemini-2.0-flash",
];

export function SettingsModal({
  open,
  onClose,
  config,
  onSave,
  status,
  onRefreshStatus,
}: SettingsModalProps) {
  const [draft, setDraft] = useState<ProviderConfig>(config);
  const [refreshing, setRefreshing] = useState(false);

  if (!open) return null;

  const setProvider = (provider: AIProvider) => {
    setDraft((prev) => ({ ...prev, provider }));
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await onRefreshStatus(draft.ollamaBaseUrl);
    } finally {
      setRefreshing(false);
    }
  };

  const handleSave = () => {
    onSave(draft);
    onClose();
  };

  const geminiReady = Boolean(draft.geminiApiKey?.trim() || status?.gemini.configuredOnServer);
  const ollamaReady = Boolean(status?.ollama.reachable);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/40 p-4 backdrop-blur-xs">
      <div className="w-full max-w-lg rounded-2xl border border-zinc-200 bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-zinc-100 px-6 py-4">
          <div>
            <h2 className="text-lg font-semibold text-zinc-900">AI Provider Settings</h2>
            <p className="text-xs text-zinc-500">
              Switch anytime between free Google Gemini API or local Ollama.
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-700"
            aria-label="Close settings"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-5 p-6">
          {/* Provider selector */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setProvider("gemini")}
              className={`flex flex-col items-start gap-2 rounded-xl border p-3.5 text-left transition ${
                draft.provider === "gemini"
                  ? "border-emerald-600 bg-emerald-50/60 ring-1 ring-emerald-600"
                  : "border-zinc-200 hover:border-zinc-300 hover:bg-zinc-50"
              }`}
            >
              <div className="flex w-full items-center justify-between">
                <Cloud className="h-5 w-5 text-emerald-600" />
                {geminiReady ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                    <CheckCircle2 className="h-3 w-3" /> Ready
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-medium text-amber-700">
                    Needs key
                  </span>
                )}
              </div>
              <div>
                <div className="text-sm font-semibold text-zinc-900">Google Gemini</div>
                <div className="text-xs text-zinc-500">Free tier via AI Studio</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setProvider("ollama")}
              className={`flex flex-col items-start gap-2 rounded-xl border p-3.5 text-left transition ${
                draft.provider === "ollama"
                  ? "border-emerald-600 bg-emerald-50/60 ring-1 ring-emerald-600"
                  : "border-zinc-200 hover:border-zinc-300 hover:bg-zinc-50"
              }`}
            >
              <div className="flex w-full items-center justify-between">
                <Cpu className="h-5 w-5 text-indigo-600" />
                {ollamaReady ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                    <CheckCircle2 className="h-3 w-3" /> Running
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-2 py-0.5 text-[11px] font-medium text-zinc-600">
                    Offline
                  </span>
                )}
              </div>
              <div>
                <div className="text-sm font-semibold text-zinc-900">Local Ollama</div>
                <div className="text-xs text-zinc-500">100% free & private</div>
              </div>
            </button>
          </div>

          {draft.provider === "gemini" ? (
            <div className="space-y-4 rounded-xl border border-zinc-200 bg-zinc-50/70 p-4">
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="text-xs font-medium text-zinc-700">
                    Gemini API Key {status?.gemini.configuredOnServer ? "(optional — .env.local detected)" : ""}
                  </label>
                  <a
                    href="https://aistudio.google.com/apikey"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 hover:underline"
                  >
                    Get free key <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
                <input
                  type="password"
                  value={draft.geminiApiKey ?? ""}
                  onChange={(e) => setDraft((prev) => ({ ...prev, geminiApiKey: e.target.value }))}
                  placeholder={
                    status?.gemini.configuredOnServer
                      ? "Using GEMINI_API_KEY from .env.local"
                      : "AIza..."
                  }
                  className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15"
                />
                <p className="mt-1.5 text-[11px] text-zinc-500">
                  Saved only in your browser&apos;s localStorage, or set{" "}
                  <code className="rounded bg-zinc-200/70 px-1 py-0.5 text-zinc-700">GEMINI_API_KEY</code> in{" "}
                  <code className="rounded bg-zinc-200/70 px-1 py-0.5 text-zinc-700">.env.local</code>.
                </p>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-700">Gemini Model</label>
                <select
                  value={draft.geminiModel || status?.gemini.defaultModel || "gemini-2.5-flash"}
                  onChange={(e) => setDraft((prev) => ({ ...prev, geminiModel: e.target.value }))}
                  className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15"
                >
                  {GEMINI_MODELS.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          ) : (
            <div className="space-y-4 rounded-xl border border-zinc-200 bg-zinc-50/70 p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs">
                  {ollamaReady ? (
                    <span className="inline-flex items-center gap-1.5 font-medium text-emerald-700">
                      <CheckCircle2 className="h-4 w-4" />
                      Connected ({status?.ollama.availableModels.length ?? 0} models found)
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 font-medium text-amber-700">
                      <AlertCircle className="h-4 w-4" />
                      Ollama not detected locally
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={handleRefresh}
                  disabled={refreshing}
                  className="inline-flex items-center gap-1 rounded-md border border-zinc-300 bg-white px-2.5 py-1 text-xs font-medium text-zinc-700 transition hover:bg-zinc-50 disabled:opacity-50"
                >
                  <RefreshCw className={`h-3 w-3 ${refreshing ? "animate-spin" : ""}`} />
                  Check
                </button>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-700">Ollama Base URL</label>
                <input
                  type="text"
                  value={draft.ollamaBaseUrl || status?.ollama.baseUrl || "http://127.0.0.1:11434"}
                  onChange={(e) => setDraft((prev) => ({ ...prev, ollamaBaseUrl: e.target.value }))}
                  placeholder="http://127.0.0.1:11434"
                  className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-700">Ollama Model</label>
                {status?.ollama.availableModels && status.ollama.availableModels.length > 0 ? (
                  <select
                    value={draft.ollamaModel || status.ollama.availableModels[0]}
                    onChange={(e) => setDraft((prev) => ({ ...prev, ollamaModel: e.target.value }))}
                    className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15"
                  >
                    {status.ollama.availableModels.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="text"
                    value={draft.ollamaModel || status?.ollama.defaultModel || "llama3.2"}
                    onChange={(e) => setDraft((prev) => ({ ...prev, ollamaModel: e.target.value }))}
                    placeholder="llama3.2"
                    className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15"
                  />
                )}
                <p className="mt-1.5 text-[11px] text-zinc-500">
                  Tip: Install Ollama and run{" "}
                  <code className="rounded bg-zinc-200/70 px-1 py-0.5 text-zinc-700">ollama pull llama3.2</code> or{" "}
                  <code className="rounded bg-zinc-200/70 px-1 py-0.5 text-zinc-700">ollama pull qwen2.5:7b</code>{" "}
                  (great for multilingual chats).
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-zinc-100 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-4 py-2 text-sm font-medium text-zinc-600 transition hover:bg-zinc-100"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-zinc-800"
          >
            Save Settings
          </button>
        </div>
      </div>
    </div>
  );
}
