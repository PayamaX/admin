import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { runtimeConfigPlugin } from "./runtimeConfigPlugin";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [react(), runtimeConfigPlugin()],
  server: {
    host: true,
  },
  build: {
    sourcemap: mode === "development",
  },
  base: "./",
}));
