import { NextRequest, NextResponse } from "next/server";
import { resolveProviderConfig } from "@/lib/ai";
import { ProviderStatus } from "@/lib/types";

export async function GET(request: NextRequest) {
  const customOllamaUrl = request.nextUrl.searchParams.get("ollamaBaseUrl") || undefined;
  const resolved = resolveProviderConfig({ ollamaBaseUrl: customOllamaUrl });

  let ollamaReachable = false;
  let availableModels: string[] = [];

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 1800);
    const res = await fetch(`${resolved.ollamaBaseUrl}/api/tags`, {
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (res.ok) {
      ollamaReachable = true;
      const data = (await res.json()) as { models?: Array<{ name?: string }> };
      availableModels = (data.models ?? [])
        .map((m) => m.name)
        .filter((name): name is string => Boolean(name));
    }
  } catch {
    ollamaReachable = false;
  }

  const status: ProviderStatus = {
    defaultProvider: resolved.provider,
    gemini: {
      configuredOnServer: Boolean(process.env.GEMINI_API_KEY?.trim()),
      defaultModel: resolved.geminiModel,
    },
    ollama: {
      reachable: ollamaReachable,
      baseUrl: resolved.ollamaBaseUrl,
      defaultModel: resolved.ollamaModel,
      availableModels,
    },
  };

  return NextResponse.json(status);
}
