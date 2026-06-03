import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";
import { fileURLToPath, URL } from "node:url";
// https://vitejs.dev/config/
export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  plugins: [
    react(),
    {
      name: "wol-api-dev",
      configureServer(server) {
        server.middlewares.use("/api/wol/meetings", async (req, res) => {
          if (req.method !== "GET") {
            res.statusCode = 405;
            res.end(JSON.stringify({ error: "Método não permitido" }));
            return;
          }
          const { handleWolMeetingsRequest } = await import("./server/wolMeetings.mjs");
          const result = await handleWolMeetingsRequest(req.url ?? "/api/wol/meetings");
          res.statusCode = result.status;
          res.setHeader("Content-Type", "application/json");
          if (result.headers) {
            for (const [k, v] of Object.entries(result.headers)) res.setHeader(k, v);
          }
          res.end(JSON.stringify(result.body));
        });
      },
    },
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["favicon.svg", "apple-touch-icon.png"],
      manifest: {
        name: "JW App — Plataforma da Congregação",
        short_name: "JW App",
        description:
          "Designações, agendas, serviço de campo e anúncios da congregação.",
        lang: "pt-PT",
        theme_color: "#2C5FB3",
        background_color: "#F4F7FB",
        display: "standalone",
        orientation: "portrait",
        start_url: "/",
        scope: "/",
        icons: [
          {
            src: "icon-192.png",
            sizes: "192x192",
            type: "image/png",
            purpose: "any",
          },
          {
            src: "icon-512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "any",
          },
          {
            src: "icon-maskable-512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
        ],
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,svg,png,woff2}"],
        navigateFallback: "index.html",
      },
      devOptions: {
        enabled: false,
      },
    }),
  ],
  server: {
    port: 3001,
    host: true,
  },
});
