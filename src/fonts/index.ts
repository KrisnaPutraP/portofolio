import localFont from "next/font/local";

/** Science Gothic can stretch from half to twice its normal width. The opening plays with that. */
export const scienceGothic = localFont({
  src: "./science-gothic.woff2",
  weight: "100 900",
  display: "block",
  variable: "--font-science-gothic",
  fallback: ["Arial Black", "Arial", "sans-serif"],
  adjustFontFallback: false,
  declarations: [{ prop: "font-stretch", value: "50% 200%" }],
});
