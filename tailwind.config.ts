const config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    container: { center: true, padding: { DEFAULT: "1.25rem", lg: "2rem", "2xl": "3rem" }, screens: { "2xl": "1440px" } },
    extend: {
      colors: {
        pearl: "#F6F4EF", paper: "#FCFBF8", ink: "#171817", muted: "#777872", line: "#E6E3DA",
        clay: { DEFAULT: "#B9684B", dark: "#94513B", pale: "#F1DDD3" },
        olive: { DEFAULT: "#68745D", dark: "#4E5B47", pale: "#E3E8DE" },
        plum: { DEFAULT: "#564654", pale: "#E9E0E7" },
        gold: "#B39463"
      },
      fontFamily: { sans: ["var(--font-sans)", "Arial", "sans-serif"], display: ["var(--font-display)", "Georgia", "serif"] },
      boxShadow: { card: "0 12px 40px rgba(23,24,23,.06)", floating: "0 20px 60px rgba(23,24,23,.13)" },
      borderRadius: { studio: "1.5rem", soft: "1rem" }
    }
  }, plugins: []
};
export default config;
