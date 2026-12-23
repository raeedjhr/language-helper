import { LanguageOption, ProficiencyLevel, Scenario } from "./types";

export const LANGUAGES: LanguageOption[] = [
  { id: "spanish", name: "Spanish", nativeName: "Español", flag: "🇪🇸", speechCode: "es-ES" },
  { id: "japanese", name: "Japanese", nativeName: "日本語", flag: "🇯🇵", speechCode: "ja-JP", usesRomanization: true },
  { id: "french", name: "French", nativeName: "Français", flag: "🇫🇷", speechCode: "fr-FR" },
  { id: "korean", name: "Korean", nativeName: "한국어", flag: "🇰🇷", speechCode: "ko-KR", usesRomanization: true },
  { id: "german", name: "German", nativeName: "Deutsch", flag: "🇩🇪", speechCode: "de-DE" },
  { id: "mandarin", name: "Mandarin", nativeName: "中文", flag: "🇨🇳", speechCode: "zh-CN", usesRomanization: true },
  { id: "italian", name: "Italian", nativeName: "Italiano", flag: "🇮🇹", speechCode: "it-IT" },
  { id: "portuguese", name: "Portuguese", nativeName: "Português", flag: "🇧🇷", speechCode: "pt-BR" },
  { id: "malay", name: "Malay", nativeName: "Bahasa Melayu", flag: "🇲🇾", speechCode: "ms-MY" },
];

export const LEVELS: Array<{
  id: ProficiencyLevel;
  label: string;
  cefr: string;
  description: string;
}> = [
  {
    id: "beginner",
    label: "Beginner",
    cefr: "A1–A2",
    description: "Short, clear sentences and everyday vocabulary.",
  },
  {
    id: "intermediate",
    label: "Intermediate",
    cefr: "B1–B2",
    description: "Natural pace, follow-up questions, and common idioms.",
  },
  {
    id: "advanced",
    label: "Advanced",
    cefr: "C1–C2",
    description: "Nuanced expressions, rich phrasing, and realistic depth.",
  },
];

export const SCENARIOS: Scenario[] = [
  {
    id: "cafe",
    title: "Ordering at a Café",
    subtitle: "Coffee, pastries & small talk",
    icon: "Coffee",
    aiRole: "a friendly local barista at a cozy neighborhood café",
    userRole: "a customer stopping by for a drink and snack",
    setting: "A warm morning café with fresh pastries and a chalkboard menu.",
    goals: [
      "Greet the barista and ask for a recommendation",
      "Order a drink with a customization (milk, ice, or sweetness)",
      "Ask for the price and pay",
    ],
  },
  {
    id: "airport",
    title: "Airport Check-in",
    subtitle: "Boarding pass, luggage & seat choice",
    icon: "Plane",
    aiRole: "a polite airline check-in agent at the international terminal",
    userRole: "a traveler checking in for an upcoming flight",
    setting: "A busy departure hall check-in counter before boarding.",
    goals: [
      "Provide your destination and check a bag",
      "Request a window or aisle seat",
      "Confirm the gate number and boarding time",
    ],
  },
  {
    id: "interview",
    title: "Job Interview",
    subtitle: "Introduce yourself & discuss experience",
    icon: "Briefcase",
    aiRole: "a warm but professional hiring manager conducting a first-round interview",
    userRole: "a candidate applying for a role you're excited about",
    setting: "A calm video call or office interview room.",
    goals: [
      "Introduce your background and current skills",
      "Answer a question about a project or strength",
      "Ask the interviewer one thoughtful question",
    ],
  },
  {
    id: "hotel",
    title: "Hotel Front Desk",
    subtitle: "Check-in, Wi-Fi & local tips",
    icon: "Building2",
    aiRole: "a helpful hotel receptionist at a boutique city hotel",
    userRole: "a guest arriving after a long trip",
    setting: "The lobby reception desk in the late afternoon.",
    goals: [
      "Confirm your reservation and check in",
      "Ask about breakfast hours or Wi-Fi",
      "Get a dinner recommendation nearby",
    ],
  },
  {
    id: "friend",
    title: "Making a New Friend",
    subtitle: "Hobbies, weekend plans & casual chat",
    icon: "Users",
    aiRole: "an outgoing local you just met at a community meetup",
    userRole: "someone new in town looking to make friends",
    setting: "A casual weekend hobby meetup at a park or lounge.",
    goals: [
      "Introduce yourself and where you're from",
      "Talk about hobbies or favorite food",
      "Suggest hanging out again sometime",
    ],
  },
  {
    id: "doctor",
    title: "Clinic Visit",
    subtitle: "Describe symptoms & understand advice",
    icon: "Stethoscope",
    aiRole: "a calm, attentive clinic doctor",
    userRole: "a patient visiting with mild cold or fatigue symptoms",
    setting: "A quiet neighborhood medical clinic.",
    goals: [
      "Explain what symptoms you have and for how long",
      "Answer a clarifying question about sleep or allergies",
      "Confirm the recommended rest or medication",
    ],
  },
];
