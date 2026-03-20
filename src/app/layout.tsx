import type { Metadata } from "next";
import { Crimson_Pro, Playfair_Display } from "next/font/google";
import "./globals.css";

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "700"],
  display: "swap",
  variable: "--font-playfair",
});

const crimson = Crimson_Pro({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  display: "swap",
  variable: "--font-crimson",
});

export const metadata: Metadata = {
  title: "The Daily You",
  description: "Answer six prompts. Get a vintage newspaper front page.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${playfair.variable} ${crimson.variable} bg-[var(--paper-bg)] text-[var(--ink)] font-[var(--font-crimson)] antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
