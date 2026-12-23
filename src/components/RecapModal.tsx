"use client";

import { BookOpen, CheckCircle2, LayoutDashboard, RotateCcw, Sparkles, Volume2, X } from "lucide-react";
import { LanguageOption, Scenario, SessionRecap } from "@/lib/types";

interface RecapModalProps {
  open: boolean;
  recap: SessionRecap | null;
  loading: boolean;
  language: LanguageOption;
  scenario: Scenario;
  xpEarned?: number;
  onClose: () => void;
  onPracticeAgain: () => void;
  onNewScenario: () => void;
  onViewDashboard?: () => void;
  onSpeak: (text: string) => void;
}

export function RecapModal({
  open,
  recap,
  loading,
  language,
  scenario,
  xpEarned,
  onClose,
  onPracticeAgain,
  onNewScenario,
  onViewDashboard,
  onSpeak,
}: RecapModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/45 p-4 backdrop-blur-xs">
      <div className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-100 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base font-semibold text-zinc-900">Session Recap</h2>
                {typeof xpEarned === "number" && xpEarned > 0 && !loading && (
                  <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
                    +{xpEarned} XP saved to Dashboard
                  </span>
                )}
              </div>
              <p className="text-xs text-zinc-500">
                {language.flag} {language.name} · {scenario.title}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-700"
            aria-label="Close recap"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-6 overflow-y-auto p-6">
          {loading ? (
            <div className="flex flex-col items-center justify-center gap-3 py-14 text-center">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-zinc-200 border-t-emerald-600" />
              <div className="text-sm font-medium text-zinc-700">
                Reviewing your conversation and collecting takeaways...
              </div>
            </div>
          ) : recap ? (
            <>
              {/* Summary */}
              <div className="rounded-xl border border-emerald-100 bg-emerald-50/60 p-4">
                <p className="text-sm leading-relaxed text-zinc-800">{recap.summary}</p>
              </div>

              {/* Strengths */}
              {recap.strengths.length > 0 && (
                <section className="space-y-2.5">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                    What went well
                  </h3>
                  <ul className="space-y-2">
                    {recap.strengths.map((item, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 rounded-xl border border-zinc-100 bg-zinc-50/70 px-3.5 py-2.5 text-sm text-zinc-700"
                      >
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {/* Phrasing Upgrades */}
              {recap.improvements.length > 0 && (
                <section className="space-y-2.5">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                    Phrasing upgrades
                  </h3>
                  <div className="space-y-2.5">
                    {recap.improvements.map((imp, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl border border-zinc-200 bg-white p-3.5 text-sm"
                      >
                        <div className="text-xs text-zinc-400 line-through">{imp.original}</div>
                        <div className="mt-1 flex items-center justify-between gap-2">
                          <span className="font-semibold text-emerald-800">{imp.better}</span>
                          <button
                            type="button"
                            onClick={() => onSpeak(imp.better)}
                            className="rounded-md p-1 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-700"
                            title="Listen"
                          >
                            <Volume2 className="h-4 w-4" />
                          </button>
                        </div>
                        <p className="mt-1 text-xs text-zinc-600">{imp.reason}</p>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Vocabulary */}
              {recap.vocabulary.length > 0 && (
                <section className="space-y-2.5">
                  <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                    <BookOpen className="h-3.5 w-3.5" />
                    Useful vocabulary from this chat
                  </h3>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {recap.vocabulary.map((v, idx) => (
                      <div
                        key={idx}
                        className="flex items-start justify-between gap-2 rounded-xl border border-zinc-200 bg-zinc-50/50 p-3"
                      >
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-zinc-900">{v.term}</div>
                          {v.romanization && (
                            <div className="text-[11px] text-zinc-500">{v.romanization}</div>
                          )}
                          <div className="mt-0.5 text-xs text-zinc-600">{v.meaning}</div>
                        </div>
                        <button
                          type="button"
                          onClick={() => onSpeak(v.term)}
                          className="shrink-0 rounded-md p-1 text-zinc-400 transition hover:bg-zinc-200/60 hover:text-zinc-700"
                          title="Listen"
                        >
                          <Volume2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </>
          ) : null}
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-zinc-100 bg-zinc-50/60 px-6 py-4">
          {onViewDashboard && (
            <button
              type="button"
              onClick={onViewDashboard}
              className="mr-auto inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-sm font-medium text-emerald-800 transition hover:bg-emerald-100"
            >
              <LayoutDashboard className="h-4 w-4" />
              View Dashboard
            </button>
          )}
          <button
            type="button"
            onClick={onPracticeAgain}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50"
          >
            <RotateCcw className="h-4 w-4" />
            Practice Again
          </button>
          <button
            type="button"
            onClick={onNewScenario}
            className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-zinc-800"
          >
            Choose New Scenario
          </button>
        </div>
      </div>
    </div>
  );
}
