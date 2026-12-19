import { defineConfig } from "oxlint";
import { tanstackConfig } from "@tanstack/oxlint-config";

export default defineConfig({
  extends: [tanstackConfig],
  plugins: ["oxc", "react", "jsx-a11y", "import", "typescript", "promise"],
  categories: {
    correctness: "error",
    suspicious: "warn",
  },
  rules: {
    "react/react-in-jsx-scope": "off",
    "import/no-unassigned-import": [
      "warn",
      {
        allow: ["**/*.css", "./envConfig", "fake-indexeddb/auto"],
      },
    ],
    "jsx-a11y/prefer-tag-over-role": "off", // temporarily disabling this until I know how to change shadcn components to use semantic tags instead of divs with roles
    "react/purity": "off", // similar reason to above, not sure how to solve it yet
  },
  env: tanstackConfig.env,
  ignorePatterns: ["cloudflare-env.d.ts", "src/routeTree.gen.ts", ...tanstackConfig.ignorePatterns],
  overrides: [
    {
      files: ["**/*.{test,spec}.{ts,tsx}"],
      plugins: ["vitest"],
    },
  ],
});
