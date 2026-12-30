import type { Config } from "tailwindcss";
export default { content: ["./src/**/*.{ts,tsx}"], theme: { extend: {
  colors: { studio: "#F3F4F6", ink: "#0A0A0A", lime: "#C8FF00" },
  fontFamily: { display: ["var(--display)", "sans-serif"], mono: ["var(--mono)", "monospace"] },
} } } satisfies Config;
