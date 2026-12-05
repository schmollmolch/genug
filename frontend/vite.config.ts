import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import { lingui } from "@lingui/vite-plugin";
import { VitePWA } from "vite-plugin-pwa";
import { apiFunctions } from "./vite.api-plugin.ts";

export default defineConfig({
  plugins: [
    react(),
    apiFunctions(),
    lingui({ macroTransform: true }),
    VitePWA({
      strategies: "injectManifest",
      srcDir: "src",
      filename: "sw.ts",
      registerType: "autoUpdate",
      includeAssets: ["favicon.ico", "robots.txt"],
      manifest: {
        name: "zeitum",
        short_name: "zeitum",
        start_url: "/",
        display: "standalone",
        theme_color: "#000000",
        background_color: "#ffffff"
      }
    })
  ],
  test: {
    environment: "jsdom",
    globals: true
  }
});
