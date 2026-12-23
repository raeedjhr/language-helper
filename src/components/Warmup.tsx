import { useState } from "react";
import { Volume2 } from "lucide-react";
import type { LanguageOption } from "@/lib/types";

const phrases: Record<string, string[]> = {
  spanish: ["Buenos días", "Un café, por favor", "¿Cuánto cuesta?"],
  french: ["Bonjour", "Un café, s’il vous plaît", "Combien ça coûte ?"],
  german: ["Guten Morgen", "Einen Kaffee, bitte", "Wie viel kostet das?"],
  japanese: ["おはようございます", "コーヒーをください", "いくらですか？"],
  korean: ["좋은 아침이에요", "커피 한 잔 주세요", "얼마예요?"],
  mandarin: ["早上好", "请给我一杯咖啡", "多少钱？"],
  italian: ["Buongiorno", "Un caffè, per favore", "Quanto costa?"],
  portuguese: ["Bom dia", "Um café, por favor", "Quanto custa?"],
  malay: ["Selamat pagi", "Tolong beri saya secawan kopi", "Berapa harganya?"]
};

export function Warmup({ language }: { language: LanguageOption }) {
  const [index, setIndex] = useState(0);
  const [revealed, reveal] = useState(false);
  const [error, warn] = useState("");
  const phrase = phrases[language.id][index];
  function listen() {
    if (!window.speechSynthesis) return warn("Audio is unavailable in this browser.");
    const voice = new SpeechSynthesisUtterance(phrase);
    voice.lang = language.speechCode;
    voice.onerror = () => warn("Audio unavailable. Check your device’s language voices.");
    speechSynthesis.cancel();
    speechSynthesis.speak(voice);
  }
  return <section className="rounded-xl border border-emerald-200 bg-white p-4">
    <div className="flex justify-between text-sm text-emerald-800">
      <strong>Café practice · {language.name}</strong><span>{index + 1} / 3</span>
    </div>
    <p className="my-2 text-lg" aria-live="polite">{["Good morning","A coffee, please","How much is it?"][index]}</p>
    {revealed ? <div className="flex flex-wrap items-center gap-3">
      <strong lang={language.speechCode}>{phrase}</strong>
      <button onClick={listen} aria-label="Listen"><Volume2 size={18}/></button>
      <button className="ml-auto text-sm underline" onClick={()=>{setIndex((index+1)%3);reveal(false);warn("")}}>{index===2?"Start again":"Next phrase"}</button>
    </div> : <button className="text-sm font-semibold text-emerald-800 underline" onClick={()=>reveal(true)}>Show translation</button>}
    {error && <p role="alert">{error}</p>}
  </section>;
}
