/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,vue}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        // 墨韵 - 深色底
        ink: {
          950: "#0d0b08", // 深墨
          900: "#1a1612", // 案牍
          800: "#241e18", // 暗木
          700: "#2f281f", // 淡墨
          600: "#3d342a",
        },
        // 宣纸 - 浅色内容面
        paper: {
          50: "#faf3e0", // 新纸
          100: "#f4ecd8", // 宣纸
          200: "#e8dcc0", // 旧纸
          300: "#d9c9a3", // 黄纸
          400: "#c4b08a",
        },
        // 朱砂 - 强调
        cinnabar: {
          400: "#c0392b", // 赤
          500: "#9d2933", // 朱砂
          600: "#7a1f28", // 深朱
          700: "#5c1620", // 暗朱
        },
        // 古金 - 高亮
        gold: {
          300: "#dcc188",
          400: "#c9a961", // 古金
          500: "#bfa46f",
          600: "#8a7340", // 旧金
        },
        // 青铜 - 次要
        bronze: {
          400: "#6b7d6e",
          500: "#4a6b5c",
        },
      },
      fontFamily: {
        // 书法显示体
        kai: ['"Ma Shan Zheng"', '"ZCOOL XiaoWei"', "serif"],
        // 标题宋体
        song: ['"ZCOOL XiaoWei"', '"Noto Serif SC"', "serif"],
        // 正文宋体
        serif: ['"Noto Serif SC"', "serif"],
      },
      boxShadow: {
        seal: "0 2px 8px rgba(157,41,51,0.4)",
        scroll: "0 8px 32px rgba(0,0,0,0.5)",
        paper: "0 4px 16px rgba(0,0,0,0.3)",
      },
      backgroundImage: {
        "ink-wash": "radial-gradient(ellipse at top, rgba(157,41,51,0.08), transparent 60%), radial-gradient(ellipse at bottom, rgba(201,169,97,0.05), transparent 50%)",
      },
      keyframes: {
        "scroll-unfurl": {
          "0%": { maxHeight: "0", opacity: "0" },
          "100%": { maxHeight: "2000px", opacity: "1" },
        },
        "seal-stamp": {
          "0%": { transform: "scale(2) rotate(-15deg)", opacity: "0" },
          "60%": { transform: "scale(0.95) rotate(-8deg)", opacity: "1" },
          "100%": { transform: "scale(1) rotate(-8deg)", opacity: "1" },
        },
        "ink-spread": {
          "0%": { opacity: "0", filter: "blur(8px)" },
          "100%": { opacity: "1", filter: "blur(0)" },
        },
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        "scroll-unfurl": "scroll-unfurl 0.8s ease-out forwards",
        "seal-stamp": "seal-stamp 0.5s cubic-bezier(0.34,1.56,0.64,1) forwards",
        "ink-spread": "ink-spread 0.6s ease-out forwards",
        "fade-up": "fade-up 0.5s ease-out forwards",
      },
    },
  },
  plugins: [],
};
