import { JetBrains_Mono } from "next/font/google";

/**
 * Preset `b1t3rHZ0E` uses JetBrains Mono for UI + headings. `globals.css` maps
 * `--font-sans`, `--font-mono`, and `--font-heading` to this variable.
 */
export const appMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-app-mono",
});

export const fontVariables = appMono.variable;
