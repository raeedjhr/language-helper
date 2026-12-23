# Language Helper

[Practice on GitHub Pages](https://raeedjhr.github.io/language-helper/)

The browser version includes a three-phrase café exercise in nine languages without credentials. Live conversations, hints and recaps send messages directly to Google using your own Gemini key. Reloading clears the key. The dashboard starts empty. Saved vocabulary and progress use browser storage shared by this origin. Use only trusted devices.

Run `npm ci` and `npm run build:pages` to create `out/`. Publish its contents including `.nojekyll` to the root of `gh-pages`. The build stages a static copy of the app and reuses its validation and prompts without server routes. Ollama and server credentials are available in the local Next.js version only.

An AI roleplay language tutor built with **Next.js, TypeScript, and Tailwind CSS** that works with either **Google Gemini (free tier)** or **local Ollama (100% free & offline)**.

## Features
- **9 Languages:** Spanish, Japanese, French, Korean, German, Mandarin, Italian, Portuguese, and Malay (with romanization support where helpful).
- **3 Proficiency Levels:** Beginner (A1–A2), Intermediate (B1–B2), and Advanced (C1–C2).
- **Roleplay Scenarios:** Ordering at a Café, Airport Check-in, Job Interview, Hotel Front Desk, Making a New Friend, Clinic Visit, plus **Custom Scenarios**.
- **In-Chat Learning Tools:**
  - Instant **Translate** toggle on AI messages.
  - Built-in **Listen (TTS)** button using the browser Web Speech API.
  - **Hint** button for 3 natural reply ideas when you get stuck.
  - Gentle **More natural phrasing** feedback on your messages without breaking character.
  - Interactive **Roleplay Goals** checklist.
- **Session Recap:** Summary of what went well, phrasing upgrades, and useful vocabulary from your chat.
- **Learning Dashboard:** Track daily streaks and XP goals, inspect your 7-day practice chart and 28-day consistency heatmap, filter by language, review saved phrases in a searchable **Vocabulary Bank** or interactive **Flashcard Quiz**, revisit phrasing upgrades, and replay past sessions.

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```

2. Run the dev server:
   ```bash
   npm run dev
   ```

3. Open [http://localhost:3000](http://localhost:3000).

## Configuring Your Free AI Provider

You can configure either provider right in the **AI Provider Settings** button (top-right of the app), or via `.env.local` (copy `.env.example` to `.env.local`):

### Option A: Google Gemini (Free Tier)
1. Get a free API key from [Google AI Studio](https://aistudio.google.com/apikey).
2. Paste it in the in-app **AI Provider Settings** modal, or add `GEMINI_API_KEY=your_key` to `.env.local`.

### Option B: Local Ollama (100% Free & Offline)
1. Install [Ollama](https://ollama.com) and pull a model:
   ```bash
   ollama pull llama3.2
   # or for stronger multilingual support:
   ollama pull qwen2.5:7b
   ```
2. Switch to **Local Ollama** in the in-app **AI Provider Settings** modal (or set `AI_PROVIDER=ollama` in `.env.local`).
