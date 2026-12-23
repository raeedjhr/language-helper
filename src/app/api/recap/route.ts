import { NextRequest, NextResponse } from "next/server";
import { generateJson } from "@/lib/ai";
import { buildRecapSystemPrompt, buildRecapUserPrompt } from "@/lib/prompts";
import { ChatMessage, LanguageOption, ProficiencyLevel, ProviderConfig, Scenario, SessionRecap } from "@/lib/types";

interface RecapRequestBody {
  language: LanguageOption;
  level: ProficiencyLevel;
  scenario: Scenario;
  messages: ChatMessage[];
  providerConfig?: Partial<ProviderConfig>;
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as RecapRequestBody;

    if (!body?.language || !body?.level || !body?.scenario) {
      return NextResponse.json({ error: "Missing language, level, or scenario." }, { status: 400 });
    }

    const result = await generateJson<Partial<SessionRecap>>({
      systemPrompt: buildRecapSystemPrompt(body.language, body.level, body.scenario),
      userPrompt: buildRecapUserPrompt(body.messages ?? []),
      config: body.providerConfig,
      temperature: 0.5,
    });

    const recap: SessionRecap = {
      summary: result?.summary?.trim() || "Great practice session! You stayed engaged in the roleplay.",
      strengths: Array.isArray(result?.strengths) ? result.strengths.filter(Boolean).slice(0, 4) : [],
      improvements: Array.isArray(result?.improvements) ? result.improvements.slice(0, 4) : [],
      vocabulary: Array.isArray(result?.vocabulary) ? result.vocabulary.slice(0, 6) : [],
    };

    return NextResponse.json(recap);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to generate session recap.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
