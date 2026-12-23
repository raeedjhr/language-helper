import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Language Helper — AI Roleplay Language Tutor",
  description:
    "Practice real-life conversations in any language with an AI roleplay tutor powered by Google Gemini or local Ollama.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={plusJakarta.variable}>
      <body className="min-h-screen bg-[#f8f7f4] text-zinc-900">{children}</body>
    </html>
  );
}
