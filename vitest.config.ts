import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import tsconfigPaths from "vite-tsconfig-paths";

export default defineConfig({
  plugins: [react(), tsconfigPaths()],
  test: {
    globals: true,
    environment: "jsdom",
    setupFiles: "./src/vitest.setup.ts",
    include: ["src/**/*.test.{ts,tsx}"],
    css: true,
    // Use 'forks' pool but with single thread to avoid Windows fork issues
    pool: "forks",
    workers: 1,
  },
});
