
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
    hmr: true,
    watch: {
      usePolling: true,
      interval: 300,
      ignored: [
        "**/public/videos/**",
        "**/public/domesticVideos/**",
        "**/public/internationalVideo/**",
        "**/*.mp4",
        "**/*.webm",
      ],
    },
  },
  plugins: [
    react(),
    mode === "development" && componentTagger(),
  ].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
