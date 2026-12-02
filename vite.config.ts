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
    rollupOptions: {
      output: {
        manualChunks(id) {
          const path = id.replace(/\\/g, "/");
          if (!path.includes("/node_modules/")) {
            return;
          }

          if (path.includes("/@mui/") || path.includes("/@emotion/")) {
            return "mui";
          }

          if (
            path.includes("/react-admin/") ||
            path.includes("/ra-") ||
            path.includes("/@tanstack/")
          ) {
            return "admin";
          }

          if (
            path.includes("/react-router/") ||
            path.includes("/react-router-dom/") ||
            path.includes("/react-dom/") ||
            path.includes("/node_modules/react/") ||
            path.includes("/scheduler/")
          ) {
            return "react";
          }

          if (path.includes("/keycloak-js/")) {
            return "keycloak";
          }

          return "vendor";
        },
      },
    },
  },
  base: "./",
}));
