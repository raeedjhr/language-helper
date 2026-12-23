"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  Check,
  Flag,
  Languages,
  Lightbulb,
  Send,
  Sparkles,
  Volume2,
  X,
} from "lucide-react";
import { ChatMessage, HintOption, LanguageOption, ProficiencyLevel, Scenario } from "@/lib/types";

interface ChatViewProps {
  language: LanguageOption;
  level: ProficiencyLevel;
  scenario: Scenario;
  messages: ChatMessage[];
  loadingReply: boolean;
  hints: HintOption[];
  loadingHints: boolean;
  onSendMessage: (text: string) => Promise<void>;
  onRequestHints: () => Promise<void>;
  onClearHints: () => void;
  onFinishSession: () => void;
  onBackToSetup: () => void;
  onSpeak: (text: string) => void;
}

export function ChatView({
  language,
  level,
  scenario,
  messages,
  loadingReply,
  hints,
  loadingHints,
  onSendMessage,
  onRequestHints,
  onClearHints,
  onFinishSession,
  onBackToSetup,
  onSpeak,
}: ChatViewProps) {
  const [input, setInput] = useState("");
  const [shownTranslations, setShownTranslations] = useState<Record<string, boolean>>({});
  const [completedGoals, setCompletedGoals] = useState<Record<number, boolean>>({});
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loadingReply, hints]);

  const toggleTranslation = (id: string) => {
    setShownTranslations((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleGoal = (idx: number) => {
    setCompletedGoals((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || loadingReply) return;
    setInput("");
    onClearHints();
    await onSendMessage(trimmed);
    inputRef.current?.focus();
  };

  const handleUseHint = (text: string) => {
    setInput(text);
    onClearHints();
    inputRef.current?.focus();
  };

  const userTurns = messages.filter((m) => m.role === "user").length;

  return (
    <div className="mx-auto flex h-[calc(100vh-4rem)] max-w-6xl flex-col px-4 py-4 sm:px-6">
      {/* Top context bar */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-zinc-200 bg-white px-4 py-3 shadow-xs">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBackToSetup}
            className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-2.5 py-1.5 text-xs font-medium text-zinc-600 transition hover:bg-zinc-50 hover:text-zinc-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Scenarios
          </button>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-base leading-none">{language.flag}</span>
              <h1 className="text-sm font-semibold text-zinc-900 sm:text-base">{scenario.title}</h1>
              <span className="hidden rounded-full bg-zinc-100 px-2 py-0.5 text-[11px] font-medium capitalize text-zinc-600 sm:inline">
                {level}
              </span>
            </div>
            <p className="text-xs text-zinc-500">
              Talking with {scenario.aiRole}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onFinishSession}
          disabled={userTurns === 0 || loadingReply}
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-45"
        >
          <Flag className="h-3.5 w-3.5" />
          Finish & Recap
        </button>
      </div>

      {/* Main split: sidebar goals + chat stream */}
      <div className="grid min-h-0 flex-1 grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Sidebar: Scenario Mission Goals */}
        <aside className="hidden flex-col gap-3 rounded-2xl border border-zinc-200 bg-white p-4 shadow-xs lg:col-span-3 lg:flex">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Setting
            </div>
            <p className="mt-1 text-xs leading-relaxed text-zinc-600">{scenario.setting}</p>
          </div>

          <div className="border-t border-zinc-100 pt-3">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Roleplay Goals
              </span>
              <span className="text-[11px] font-medium text-emerald-700">
                {Object.values(completedGoals).filter(Boolean).length}/{scenario.goals.length}
              </span>
            </div>
            <ul className="space-y-2">
              {scenario.goals.map((goal, idx) => {
                const done = Boolean(completedGoals[idx]);
                return (
                  <li key={idx}>
                    <button
                      type="button"
                      onClick={() => toggleGoal(idx)}
                      className={`flex w-full items-start gap-2 rounded-xl border p-2.5 text-left text-xs transition ${
                        done
                          ? "border-emerald-200 bg-emerald-50/70 text-emerald-900 line-through"
                          : "border-zinc-100 bg-zinc-50/70 text-zinc-700 hover:border-zinc-200"
                      }`}
                    >
                      <span
                        className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                          done
                            ? "border-emerald-600 bg-emerald-600 text-white"
                            : "border-zinc-300 bg-white"
                        }`}
                      >
                        {done && <Check className="h-2.5 w-2.5" />}
                      </span>
                      <span className="leading-snug">{goal}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="mt-auto rounded-xl bg-zinc-50 p-3 text-[11px] leading-relaxed text-zinc-500">
            Click <strong className="text-zinc-700">Translate</strong> or the{" "}
            <strong className="text-zinc-700">speaker icon</strong> on any message, or tap{" "}
            <strong className="text-zinc-700">Need a hint?</strong> if you get stuck.
          </div>
        </aside>

        {/* Chat Area */}
        <div className="flex min-h-0 flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-xs lg:col-span-9">
          {/* Messages */}
          <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">
            {messages.map((msg) => {
              const isAssistant = msg.role === "assistant";
              const showTrans = Boolean(shownTranslations[msg.id]);

              if (isAssistant) {
                return (
                  <div key={msg.id} className="flex flex-col items-start gap-1.5">
                    <div className="max-w-[85%] rounded-2xl rounded-tl-sm border border-zinc-200/80 bg-[#f8f7f4] px-4 py-3 text-zinc-900 sm:max-w-[78%]">
                      <p className="whitespace-pre-wrap text-sm leading-relaxed sm:text-[15px]">
                        {msg.content}
                      </p>

                      {msg.romanization && (
                        <p className="mt-1 text-xs italic text-zinc-500">{msg.romanization}</p>
                      )}

                      {showTrans && msg.translation && (
                        <div className="mt-2.5 border-t border-zinc-200/80 pt-2 text-xs leading-relaxed text-zinc-600">
                          {msg.translation}
                        </div>
                      )}

                      <div className="mt-2.5 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onSpeak(msg.content)}
                          className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium text-zinc-500 transition hover:bg-zinc-200/60 hover:text-zinc-800"
                          title="Listen"
                        >
                          <Volume2 className="h-3.5 w-3.5" />
                          Listen
                        </button>
                        {msg.translation && (
                          <button
                            type="button"
                            onClick={() => toggleTranslation(msg.id)}
                            className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium transition ${
                              showTrans
                                ? "bg-emerald-100 text-emerald-800"
                                : "text-zinc-500 hover:bg-zinc-200/60 hover:text-zinc-800"
                            }`}
                          >
                            <Languages className="h-3.5 w-3.5" />
                            {showTrans ? "Hide translation" : "Translate"}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              }

              return (
                <div key={msg.id} className="flex flex-col items-end gap-1.5">
                  <div className="max-w-[85%] rounded-2xl rounded-tr-sm bg-zinc-900 px-4 py-3 text-white sm:max-w-[78%]">
                    <p className="whitespace-pre-wrap text-sm leading-relaxed sm:text-[15px]">
                      {msg.content}
                    </p>
                  </div>

                  {msg.feedback?.hasSuggestion && (
                    <div className="max-w-[85%] rounded-xl border border-amber-200 bg-amber-50/80 px-3.5 py-2.5 text-xs text-amber-950 sm:max-w-[75%]">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1 font-semibold text-amber-900">
                          <Sparkles className="h-3.5 w-3.5 text-amber-600" />
                          More natural phrasing
                        </span>
                        <button
                          type="button"
                          onClick={() => onSpeak(msg.feedback!.naturalVersion)}
                          className="rounded p-0.5 text-amber-700 hover:bg-amber-100"
                          title="Listen to suggested phrasing"
                        >
                          <Volume2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <p className="mt-1 font-medium text-zinc-900">
                        {msg.feedback.naturalVersion}
                      </p>
                      {msg.feedback.explanation && (
                        <p className="mt-0.5 text-amber-900/80">{msg.feedback.explanation}</p>
                      )}
                    </div>
                  )}
                </div>
              );
            })}

            {loadingReply && (
              <div className="flex items-start">
                <div className="inline-flex items-center gap-1.5 rounded-2xl rounded-tl-sm border border-zinc-200/80 bg-[#f8f7f4] px-4 py-3">
                  <span className="h-2 w-2 animate-bounce rounded-full bg-zinc-400 [animation-delay:-0.2s]" />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-zinc-400 [animation-delay:-0.1s]" />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-zinc-400" />
                </div>
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* Hints Drawer */}
          {(loadingHints || hints.length > 0) && (
            <div className="border-t border-zinc-100 bg-emerald-50/40 px-4 py-3 sm:px-6">
              <div className="mb-2 flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-900">
                  <Lightbulb className="h-3.5 w-3.5 text-emerald-600" />
                  {loadingHints ? "Thinking of reply ideas..." : "Click a suggestion to use it"}
                </span>
                <button
                  type="button"
                  onClick={onClearHints}
                  className="rounded p-0.5 text-zinc-400 hover:bg-zinc-200/60 hover:text-zinc-700"
                  aria-label="Close hints"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>

              {!loadingHints && (
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {hints.map((hint, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleUseHint(hint.text)}
                      className="flex flex-col items-start rounded-xl border border-emerald-200/80 bg-white p-2.5 text-left transition hover:border-emerald-500 hover:shadow-xs"
                    >
                      <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                        {hint.tone}
                      </span>
                      <span className="mt-1 text-xs font-semibold text-zinc-900">{hint.text}</span>
                      {hint.romanization && (
                        <span className="text-[11px] italic text-zinc-400">
                          {hint.romanization}
                        </span>
                      )}
                      <span className="mt-0.5 text-[11px] text-zinc-500">{hint.translation}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Composer */}
          <form
            onSubmit={handleSubmit}
            className="border-t border-zinc-100 bg-white p-3 sm:px-5 sm:py-3.5"
          >
            <div className="flex items-end gap-2">
              <button
                type="button"
                onClick={onRequestHints}
                disabled={loadingHints || loadingReply || messages.length === 0}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2.5 text-xs font-medium text-zinc-700 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800 disabled:opacity-45"
                title="Get reply suggestions"
              >
                <Lightbulb className="h-4 w-4 text-amber-500" />
                <span className="hidden sm:inline">Hint</span>
              </button>

              <textarea
                ref={inputRef}
                rows={1}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    void handleSubmit();
                  }
                }}
                placeholder={`Reply in ${language.name}...`}
                className="max-h-32 min-h-[42px] flex-1 resize-none rounded-xl border border-zinc-300 bg-white px-3.5 py-2.5 text-sm text-zinc-900 outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15"
              />

              <button
                type="submit"
                disabled={!input.trim() || loadingReply}
                className="inline-flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-xl bg-zinc-900 text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-45"
                aria-label="Send message"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
