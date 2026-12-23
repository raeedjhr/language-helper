import type { Metadata } from "next";
import "./globals.css";



export const metadata: Metadata = {
  icons: { icon: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='7' fill='%23065f46'/%3E%3Cpath fill='white' d='M8 8h16v12H14l-6 5z'/%3E%3C/svg%3E" },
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
    <html lang="en">
      <body className="min-h-screen bg-[#f8f7f4] text-zinc-900">{children}</body>
    </html>
  );
}
