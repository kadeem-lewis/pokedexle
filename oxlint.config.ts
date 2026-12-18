import { defineConfig } from "oxlint";

export default defineConfig({
  plugins: ["oxc", "react", "jsx-a11y", "nextjs", "import", "typescript", "promise"],
  categories: {
    correctness: "error",
    suspicious: "warn",
  },
  rules: {
    "react/react-in-jsx-scope": "off",
    "import/no-unassigned-import": [
      "warn",
      {
        allow: ["**/*.css", "dotenv/config", "fake-indexeddb/auto"],
      },
    ],
  },
  ignorePatterns: ["cloudflare-env.d.ts"],
  overrides: [
    {
      files: ["**/*.{test,spec}.{ts,tsx}"],
      plugins: ["vitest"],
    },
  ],
});
