import type { Metadata } from "next";
import { Rajdhani, Inter } from "next/font/google";
import { Toaster } from "react-hot-toast";
import "./globals.css";

const rajdhani = Rajdhani({
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
  variable: "--font-rajdhani",
  display: "swap",
});

const inter = Inter({
  weight: ["300", "400", "500", "600", "700", "800"],
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "🏏 AI Cricket Quiz Battle — IPL Trivia Showdown",
  description:
    "Real-time multiplayer IPL cricket quiz with AI-generated questions, live leaderboard, and rapid-fire timer. Build with AI competition entry.",
  keywords: ["IPL", "cricket", "quiz", "multiplayer", "AI", "trivia"],
  openGraph: {
    title: "AI Cricket Quiz Battle",
    description: "Play real-time multiplayer IPL cricket trivia powered by AI!",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${rajdhani.variable} ${inter.variable}`}>
      <body className="bg-ipl font-inter antialiased">
        {children}
        <Toaster
          position="top-center"
          toastOptions={{
            style: {
              background: "rgba(26,26,62,0.95)",
              color: "#fff",
              border: "1px solid rgba(245,166,35,0.3)",
              backdropFilter: "blur(12px)",
              fontFamily: "var(--font-rajdhani)",
              fontWeight: "600",
              fontSize: "0.95rem",
              letterSpacing: "0.03em",
            },
            success: {
              iconTheme: { primary: "#22c55e", secondary: "#0f0f23" },
            },
            error: {
              iconTheme: { primary: "#e63946", secondary: "#0f0f23" },
            },
          }}
        />
      </body>
    </html>
  );
}
