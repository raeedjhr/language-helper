import { ChatMessage, LanguageOption, ProficiencyLevel, Scenario } from "./types";

const LEVEL_GUIDANCE: Record<ProficiencyLevel, string> = {
  beginner:
    "Beginner (A1-A2): Use very clear, short sentences (1-2 sentences max), common high-frequency words, and avoid slang. Ask one simple question at a time.",
  intermediate:
    "Intermediate (B1-B2): Use natural everyday speech (2-3 sentences), occasional common idioms, and realistic follow-up questions.",
  advanced:
    "Advanced (C1-C2): Speak like a native speaker with nuanced phrasing, natural idioms, and realistic conversational depth.",
};

export function buildRoleplaySystemPrompt(
  language: LanguageOption,
  level: ProficiencyLevel,
  scenario: Scenario
): string {
  const romanizationRule = language.usesRomanization
    ? `Include a helpful romanization (e.g., romaji, pinyin, or revised romanization) in "romanization".`
    : `Set "romanization" to "".`;

  return `You are an encouraging, immersive language tutor conducting a live roleplay in ${language.name} (${language.nativeName}).

ROLEPLAY CONTEXT:
- Your character: ${scenario.aiRole}
- Learner's role: ${scenario.userRole}
- Setting: ${scenario.setting}
- Learner level: ${LEVEL_GUIDANCE[level]}

RULES:
1. Stay 100% in character in "reply" and write ONLY in ${language.name}.
2. Keep the conversation natural, warm, and moving forward with a clear cue or question.
3. Provide an accurate, natural English translation of your reply in "translation".
4. ${romanizationRule}
5. Evaluate ONLY the learner's latest message (if one exists) inside "feedback":
   - If the learner's message is already natural and grammatically solid for their level, set "hasSuggestion" to false, "naturalVersion" to "", and "explanation" to "".
   - If there is a grammar, word-choice, or politeness improvement worth noting (or if they wrote in English instead of ${language.name}), set "hasSuggestion" to true, give the improved version in ${language.name} in "naturalVersion", and a brief, kind 1-sentence explanation in English in "explanation".
   - If this is the opening turn (no learner message yet), set "hasSuggestion" to false.

Return STRICT JSON matching this exact schema:
{
  "reply": "string",
  "translation": "string",
  "romanization": "string",
  "feedback": {
    "hasSuggestion": boolean,
    "naturalVersion": "string",
    "explanation": "string"
  }
}`;
}

export function buildRoleplayUserPrompt(messages: ChatMessage[]): string {
  if (messages.length === 0) {
    return "Start the roleplay with a warm, realistic opening line in character.";
  }

  const transcript = messages
    .map((m) => `${m.role === "assistant" ? "Character" : "Learner"}: ${m.content}`)
    .join("\n");

  return `Here is the conversation so far:\n${transcript}\n\nRespond in character to the Learner's latest message, and include gentle feedback on the Learner's latest message if helpful.`;
}

export function buildHintSystemPrompt(
  language: LanguageOption,
  level: ProficiencyLevel,
  scenario: Scenario
): string {
  const romanizationRule = language.usesRomanization
    ? `Include helpful romanization in "romanization".`
    : `Set "romanization" to "".`;

  return `You are a helpful ${language.name} language coach assisting a ${level} learner during a roleplay.
Context: The learner is ${scenario.userRole} talking to ${scenario.aiRole}.
Suggest 3 natural ways the learner could reply next in ${language.name}, tailored to ${LEVEL_GUIDANCE[level]}.
${romanizationRule}

Return STRICT JSON matching this exact schema:
{
  "hints": [
    {
      "text": "reply in ${language.name}",
      "romanization": "string",
      "translation": "natural English meaning",
      "tone": "short 1-2 word label like Polite, Casual, or Curious"
    }
  ]
}`;
}

export function buildHintUserPrompt(messages: ChatMessage[]): string {
  const transcript = messages
    .slice(-6)
    .map((m) => `${m.role === "assistant" ? "Character" : "Learner"}: ${m.content}`)
    .join("\n");

  return `Recent conversation:\n${transcript}\n\nGive 3 distinct, natural reply options for the Learner.`;
}

export function buildRecapSystemPrompt(
  language: LanguageOption,
  level: ProficiencyLevel,
  scenario: Scenario
): string {
  const romanizationRule = language.usesRomanization
    ? `Include helpful romanization in "romanization" for each vocabulary item.`
    : `Set "romanization" to "" for each vocabulary item.`;

  return `You are a supportive ${language.name} tutor reviewing a completed ${level} roleplay ("${scenario.title}").
Write a concise, encouraging session recap in English (with target-language examples in ${language.name}).
${romanizationRule}

Return STRICT JSON matching this exact schema:
{
  "summary": "2-sentence encouraging overview of how the learner did",
  "strengths": ["2 to 3 specific things the learner did well"],
  "improvements": [
    {
      "original": "what the learner wrote",
      "better": "more natural phrasing in ${language.name}",
      "reason": "brief friendly explanation"
    }
  ],
  "vocabulary": [
    {
      "term": "useful word or phrase from the conversation in ${language.name}",
      "romanization": "string",
      "meaning": "English meaning"
    }
  ]
}`;
}

export function buildRecapUserPrompt(messages: ChatMessage[]): string {
  const transcript = messages
    .map((m) => `${m.role === "assistant" ? "Character" : "Learner"}: ${m.content}`)
    .join("\n");

  return `Full roleplay transcript:\n${transcript}\n\nGenerate the session recap (up to 3 improvements and 4-6 key vocabulary items).`;
}
