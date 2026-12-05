import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: "jsdom",
    setupFiles: "./src/vitest.setup.ts",
    css: true,
    // Use 'forks' pool but with single thread to avoid Windows fork issues
    pool: "forks",
    workers: 1,
  },
});
