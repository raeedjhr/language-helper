import { AIProvider, ProviderConfig } from "./types";

interface GenerateJsonParams {
  systemPrompt: string;
  userPrompt: string;
  config?: Partial<ProviderConfig>;
  temperature?: number;
}

export function resolveProviderConfig(override?: Partial<ProviderConfig>): {
  provider: AIProvider;
  geminiApiKey: string;
  geminiModel: string;
  ollamaBaseUrl: string;
  ollamaModel: string;
} {
  const envProvider = process.env.AI_PROVIDER === "ollama" ? "ollama" : "gemini";
  const provider: AIProvider = override?.provider ?? envProvider;

  return {
    provider,
    geminiApiKey: (override?.geminiApiKey?.trim() || process.env.GEMINI_API_KEY || "").trim(),
    geminiModel: (override?.geminiModel?.trim() || process.env.GEMINI_MODEL || "gemini-2.5-flash").trim(),
    ollamaBaseUrl: (override?.ollamaBaseUrl?.trim() || process.env.OLLAMA_BASE_URL || "http://127.0.0.1:11434")
      .trim()
      .replace(/\/+$/, ""),
    ollamaModel: (override?.ollamaModel?.trim() || process.env.OLLAMA_MODEL || "llama3.2").trim(),
  };
}

function extractJsonText(raw: string): string {
  const trimmed = raw.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced?.[1]) {
    return fenced[1].trim();
  }
  const firstBrace = trimmed.indexOf("{");
  const lastBrace = trimmed.lastIndexOf("}");
  if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
    return trimmed.slice(firstBrace, lastBrace + 1);
  }
  return trimmed;
}

export async function generateJson<T>({
  systemPrompt,
  userPrompt,
  config,
  temperature = 0.7,
}: GenerateJsonParams): Promise<T> {
  const resolved = resolveProviderConfig(config);

  if (resolved.provider === "gemini") {
    if (!resolved.geminiApiKey) {
      throw new Error(
        "Gemini API key is missing. Add GEMINI_API_KEY to .env.local or paste a free key in AI Settings (top right), or switch to local Ollama."
      );
    }

    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      resolved.geminiModel
    )}:generateContent?key=${encodeURIComponent(resolved.geminiApiKey)}`;

    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        system_instruction: {
          parts: [{ text: systemPrompt }],
        },
        contents: [
          {
            role: "user",
            parts: [{ text: userPrompt }],
          },
        ],
        generationConfig: {
          temperature,
          responseMimeType: "application/json",
        },
      }),
    });

    if (!response.ok) {
      const errorBody = await response.text().catch(() => "");
      throw new Error(
        `Gemini API error (${response.status}): ${errorBody.slice(0, 260) || response.statusText}`
      );
    }

    const data = (await response.json()) as {
      candidates?: Array<{
        content?: { parts?: Array<{ text?: string }> };
      }>;
    };

    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) {
      throw new Error("Gemini returned an empty response. Please try again.");
    }

    return JSON.parse(extractJsonText(text)) as T;
  }

  // Ollama provider
  const ollamaUrl = `${resolved.ollamaBaseUrl}/api/chat`;
  let response: Response;
  try {
    response = await fetch(ollamaUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: resolved.ollamaModel,
        stream: false,
        format: "json",
        options: {
          temperature,
        },
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
      }),
    });
  } catch {
    throw new Error(
      `Could not reach Ollama at ${resolved.ollamaBaseUrl}. Make sure Ollama is running (e.g. "ollama serve") and you have pulled a model (e.g. "ollama pull ${resolved.ollamaModel}").`
    );
  }

  if (!response.ok) {
    const errorBody = await response.text().catch(() => "");
    throw new Error(
      `Ollama error (${response.status}): ${errorBody.slice(0, 260) || response.statusText}`
    );
  }

  const data = (await response.json()) as {
    message?: { content?: string };
  };
  const text = data.message?.content;
  if (!text) {
    throw new Error("Ollama returned an empty response.");
  }

  return JSON.parse(extractJsonText(text)) as T;
}
