import { NextRequest, NextResponse } from "next/server";
import { generateJson } from "@/lib/ai";
import { buildHintSystemPrompt, buildHintUserPrompt } from "@/lib/prompts";
import { ChatMessage, HintOption, LanguageOption, ProficiencyLevel, ProviderConfig, Scenario } from "@/lib/types";

interface HintRequestBody {
  language: LanguageOption;
  level: ProficiencyLevel;
  scenario: Scenario;
  messages: ChatMessage[];
  providerConfig?: Partial<ProviderConfig>;
}

interface HintModelResponse {
  hints?: HintOption[];
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as HintRequestBody;

    if (!body?.language || !body?.level || !body?.scenario) {
      return NextResponse.json({ error: "Missing language, level, or scenario." }, { status: 400 });
    }

    const result = await generateJson<HintModelResponse>({
      systemPrompt: buildHintSystemPrompt(body.language, body.level, body.scenario),
      userPrompt: buildHintUserPrompt(body.messages ?? []),
      config: body.providerConfig,
      temperature: 0.8,
    });

    const hints = Array.isArray(result?.hints)
      ? result.hints
          .filter((h) => h && typeof h.text === "string" && h.text.trim().length > 0)
          .slice(0, 3)
          .map((h) => ({
            text: h.text.trim(),
            romanization: h.romanization?.trim() || "",
            translation: h.translation?.trim() || "",
            tone: h.tone?.trim() || "Natural",
          }))
      : [];

    return NextResponse.json({ hints });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to generate hints.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
