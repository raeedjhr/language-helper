"use client";

import { Warmup } from "./Warmup";
import { useState } from "react";
import {
  ArrowRight,
  Briefcase,
  Building2,
  Coffee,
  Plane,
  Stethoscope,
  Users,
  Wand2,
} from "lucide-react";
import { LANGUAGES, LEVELS, SCENARIOS } from "@/lib/scenarios";
import { LanguageOption, ProficiencyLevel, Scenario } from "@/lib/types";

interface SetupViewProps {
  selectedLanguage: LanguageOption;
  onSelectLanguage: (lang: LanguageOption) => void;
  selectedLevel: ProficiencyLevel;
  onSelectLevel: (level: ProficiencyLevel) => void;
  selectedScenario: Scenario;
  onSelectScenario: (scenario: Scenario) => void;
  onStart: (scenarioToStart: Scenario) => void;
  starting: boolean;
}

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Coffee,
  Plane,
  Briefcase,
  Building2,
  Users,
  Stethoscope,
};

export function SetupView({
  selectedLanguage,
  onSelectLanguage,
  selectedLevel,
  onSelectLevel,
  selectedScenario,
  onSelectScenario,
  onStart,
  starting,
}: SetupViewProps) {
  const [useCustom, setUseCustom] = useState(Boolean(selectedScenario.isCustom));
  const [customTitle, setCustomTitle] = useState("Weekend Street Market");
  const [customAiRole, setCustomAiRole] = useState("a friendly street food vendor");
  const [customSetting, setCustomSetting] = useState(
    "A lively night market with local snacks and handmade crafts."
  );

  const handleStart = () => {
    if (useCustom) {
      const customScenario: Scenario = {
        id: "custom",
        title: customTitle.trim() || "Custom Roleplay",
        subtitle: "Your custom conversation",
        icon: "Wand2",
        aiRole: customAiRole.trim() || "a friendly local conversation partner",
        userRole: "yourself practicing real-world conversation",
        setting: customSetting.trim() || "A realistic everyday setting.",
        goals: [
          "Greet your partner and open the conversation",
          "Ask a follow-up question in character",
          "Wrap up the conversation naturally",
        ],
        isCustom: true,
      };
      onSelectScenario(customScenario);
      onStart(customScenario);
      return;
    }

    onStart(selectedScenario);
  };

  return (
    <div className="mx-auto max-w-5xl space-y-5 px-4 py-5 sm:px-6 sm:py-6">
      <div><h1 className="text-2xl font-bold tracking-tight">Practice a conversation</h1>
      <p className="mt-1 text-sm text-zinc-600">Try three café phrases for free, or choose a scenario for a live roleplay.</p></div>
      {/* Step 1: Language */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-500">
            1. Choose a language
          </h2>
          <span className="text-xs text-zinc-400">
            Selected: <strong className="text-zinc-700">{selectedLanguage.name}</strong>
          </span>
        </div>
        <select className="w-full rounded-lg border border-zinc-300 bg-white p-3" aria-label="Practice language"
          value={selectedLanguage.id} onChange={e=>onSelectLanguage(LANGUAGES.find(l=>l.id===e.target.value)!)}>
          {LANGUAGES.map(l=><option key={l.id} value={l.id}>{l.name} · {l.nativeName}</option>)}
        </select>
        <Warmup key={selectedLanguage.id} language={selectedLanguage} />
      </section>

      {/* Step 2: Level */}
      <section className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-500">
          2. Choose your level
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {LEVELS.map((lvl) => {
            const active = lvl.id === selectedLevel;
            return (
              <button
                key={lvl.id} aria-pressed={active}
                type="button"
                onClick={() => onSelectLevel(lvl.id)}
                className={`rounded-xl border p-4 text-left transition ${
                  active
                    ? "border-emerald-600 bg-white shadow-xs ring-1 ring-emerald-600"
                    : "border-zinc-200/90 bg-white/70 hover:border-zinc-300 hover:bg-white"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-zinc-900">{lvl.label}</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                      active ? "bg-emerald-100 text-emerald-800" : "bg-zinc-100 text-zinc-600"
                    }`}
                  >
                    {lvl.cefr}
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-zinc-500">{lvl.description}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Step 3: Scenario */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-500">
            3. Pick a roleplay scenario
          </h2>
          <button
            type="button"
            onClick={() => setUseCustom((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition ${
              useCustom
                ? "border-emerald-600 bg-emerald-50 text-emerald-800"
                : "border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-50"
            }`}
          >
            <Wand2 className="h-3.5 w-3.5" />
            {useCustom ? "Using Custom Scenario" : "Create Custom Scenario"}
          </button>
        </div>

        {useCustom ? (
          <div className="space-y-4 rounded-2xl border border-emerald-200 bg-white p-5 shadow-xs">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-700">
                  Scenario Title
                </label>
                <input
                  type="text"
                  value={customTitle}
                  onChange={(e) => setCustomTitle(e.target.value)}
                  placeholder="e.g., Renting an Apartment"
                  className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm text-zinc-900 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-700">
                  Who does the AI play?
                </label>
                <input
                  type="text"
                  value={customAiRole}
                  onChange={(e) => setCustomAiRole(e.target.value)}
                  placeholder="e.g., a friendly landlord showing a studio"
                  className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm text-zinc-900 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15"
                />
              </div>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-700">
                Setting / Situation
              </label>
              <textarea
                rows={2}
                value={customSetting}
                onChange={(e) => setCustomSetting(e.target.value)}
                placeholder="Describe where you are and what you're trying to do..."
                className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm text-zinc-900 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15"
              />
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {SCENARIOS.map((scenario) => {
              const active = !useCustom && scenario.id === selectedScenario.id;
              const Icon = ICON_MAP[scenario.icon] ?? Coffee;
              return (
                <button
                  key={scenario.id} aria-pressed={active}
                  type="button"
                  onClick={() => {
                    setUseCustom(false);
                    onSelectScenario(scenario);
                  }}
                  className={`flex flex-col items-start rounded-2xl border p-4 text-left transition ${
                    active
                      ? "border-emerald-600 bg-white shadow-xs ring-1 ring-emerald-600"
                      : "border-zinc-200/90 bg-white/70 hover:border-zinc-300 hover:bg-white"
                  }`}
                >
                  <div
                    className={`mb-3 flex h-10 w-10 items-center justify-center rounded-xl ${
                      active ? "bg-emerald-600 text-white" : "bg-zinc-100 text-zinc-700"
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="text-sm font-semibold text-zinc-900">{scenario.title}</div>
                  <div className="mt-0.5 text-xs text-zinc-500">{scenario.subtitle}</div>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Start CTA */}
      <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-zinc-200 bg-white p-5 shadow-xs sm:flex-row sm:items-center">
        <div>
          <div className="text-sm font-semibold text-zinc-900">
            {selectedLanguage.name} ·{" "}
            <span className="capitalize">{selectedLevel}</span> ·{" "}
            {useCustom ? customTitle || "Custom Roleplay" : selectedScenario.title}
          </div>
          <p className="mt-0.5 text-xs text-zinc-500">
            {process.env.NEXT_PUBLIC_PAGES ? "Live roleplay requires your own Gemini API key. Your messages go to Google." : "Connect Gemini or Ollama in settings for live roleplay."}
          </p>
        </div>
        <button
          type="button"
          onClick={handleStart}
          disabled={starting}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-zinc-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
        >
          {starting ? "Starting roleplay..." : "Start Roleplay"}
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
