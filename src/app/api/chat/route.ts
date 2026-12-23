import { NextRequest, NextResponse } from "next/server";
import { generateJson } from "@/lib/ai";
import { buildRoleplaySystemPrompt, buildRoleplayUserPrompt } from "@/lib/prompts";
import { ChatMessage, LanguageOption, MessageFeedback, ProficiencyLevel, ProviderConfig, Scenario } from "@/lib/types";

interface ChatRequestBody {
  language: LanguageOption;
  level: ProficiencyLevel;
  scenario: Scenario;
  messages: ChatMessage[];
  providerConfig?: Partial<ProviderConfig>;
}

interface RoleplayModelResponse {
  reply: string;
  translation?: string;
  romanization?: string;
  feedback?: Partial<MessageFeedback>;
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as ChatRequestBody;

    if (!body?.language || !body?.level || !body?.scenario) {
      return NextResponse.json({ error: "Missing language, level, or scenario." }, { status: 400 });
    }

    const systemPrompt = buildRoleplaySystemPrompt(body.language, body.level, body.scenario);
    const userPrompt = buildRoleplayUserPrompt(body.messages ?? []);

    const result = await generateJson<RoleplayModelResponse>({
      systemPrompt,
      userPrompt,
      config: body.providerConfig,
      temperature: 0.75,
    });

    if (!result?.reply || typeof result.reply !== "string") {
      return NextResponse.json(
        { error: "The AI response was missing a reply. Please try again." },
        { status: 502 }
      );
    }

    const feedback: MessageFeedback = {
      hasSuggestion: Boolean(result.feedback?.hasSuggestion && result.feedback?.naturalVersion),
      naturalVersion: result.feedback?.naturalVersion?.trim() || "",
      explanation: result.feedback?.explanation?.trim() || "",
    };

    return NextResponse.json({
      reply: result.reply.trim(),
      translation: result.translation?.trim() || "",
      romanization: result.romanization?.trim() || "",
      feedback,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to generate reply.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
