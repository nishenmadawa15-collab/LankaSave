import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
    // The default 5s is not enough for the first file of a cold run on Windows:
    // the transform plus ICU load alone took that long, which flaked
    // format.test.ts and exportPlan.test.ts on a fresh cache while they were
    // asserting nothing slow at all.
    testTimeout: 15000,
  },
});
