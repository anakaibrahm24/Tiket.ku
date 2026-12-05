import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: "jsdom",
    setupFiles: "./src/vitest.setup.ts",
    css: true,
  
    threads: {
      // Number of worker threads. Defaults to number of CPUs.
      // Set to 1 for debugging or single-threaded environments.
      // amount: 1,
    },
  },
});
