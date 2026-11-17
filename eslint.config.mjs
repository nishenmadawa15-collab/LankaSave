import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    // Hosting bundle built by scripts/package-standalone.mjs
    "dist/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Agent git worktrees live here: full checkouts of this repo, each with its
    // own .next and node_modules. Without this, `eslint` lints every copy —
    // thousands of findings from built output, and a hard read error whenever a
    // worktree changes mid-run.
    ".claude/**",
  ]),
]);

export default eslintConfig;
