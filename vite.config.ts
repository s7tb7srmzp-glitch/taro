import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

// Shown at the bottom of the app so it is clear which build is running.
const builtAt = new Intl.DateTimeFormat("ko-KR", {
  timeZone: "Asia/Seoul",
  month: "numeric",
  day: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
}).format(new Date());

// https://vite.dev/config/
export default defineConfig({
  base: "/taro/",
  define: { __APP_VERSION__: JSON.stringify(builtAt) },
  plugins: [
    react(),
    VitePWA({
      // "prompt": a new version waits until the user taps reload (see UpdateNotice).
      registerType: "prompt",
      includeAssets: ["favicon.svg"],
      manifest: {
        name: "타로 리딩",
        short_name: "타로리딩",
        description: "카드를 직접 골라 배치하는 개인용 타로 리딩 앱",
        start_url: "/taro/",
        scope: "/taro/",
        display: "standalone",
        background_color: "#1b1420",
        theme_color: "#1b1420",
        icons: [
          { src: "icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
          { src: "icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
          { src: "icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
      },
    }),
  ],
});
