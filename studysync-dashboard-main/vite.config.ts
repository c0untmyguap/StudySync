import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
    proxy: {
      "/api": {
        target: "http://localhost:8000",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ""),
      },
      "/schedule": "http://localhost:8000",
      "/add_class": "http://localhost:8000",
      "/conflicts": "http://localhost:8000",
      "/analytics": "http://localhost:8000",
      "/progress": "http://localhost:8000",
      "/recommendations": "http://localhost:8000",
      "/llm": "http://localhost:8000",
      "/ping": "http://localhost:8000",
      "/auth": "http://localhost:8000",
      "/calendar/sync": "http://localhost:8000",
      "/calendar/status": "http://localhost:8000",
    },
  },
  plugins: [react(), mode === "development" && componentTagger()].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
