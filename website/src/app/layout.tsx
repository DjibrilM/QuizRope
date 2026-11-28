import type { Metadata } from "next";
import {
  Architects_Daughter,
  Inter,
  Luckiest_Guy,
  Plus_Jakarta_Sans,
} from "next/font/google";
import "katex/dist/katex.min.css";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-display",
  display: "swap",
});

const architects = Architects_Daughter({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-hand",
  display: "swap",
});

const luckiestGuy = Luckiest_Guy({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-brand",
  display: "swap",
});

export const metadata: Metadata = {
  title: "QuizRope — AI Homework Tutor & Family Quiz Battles",
  description:
    "Turn homework and studying into a game kids love. Scan worksheets for step-by-step AI explanations, play solo or split-screen quiz battles, and track real progress from your Parent Hub.",
  openGraph: {
    title: "QuizRope — AI Homework Tutor & Family Quiz Battles",
    description:
      "Homework help kids actually want to open. Scan worksheets, battle in solo or split-screen quizzes, and see real learning insights.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${plusJakarta.variable} ${architects.variable} ${luckiestGuy.variable}`}
    >
      <body className="bg-white text-[#0B0B0F] antialiased">{children}</body>
    </html>
  );
}
