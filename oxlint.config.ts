import { defineConfig } from "oxlint";
import pluginQuery from "@tanstack/eslint-plugin-query";
import { TANSTACK_QUERY_RULES, TANSTACK_START_RULES } from "oxlint-plugin-react-doctor";

export default defineConfig({
  plugins: ["oxc", "react", "jsx-a11y", "import", "typescript", "promise"],
  jsPlugins: [
    "@tanstack/eslint-plugin-query",
    { name: "react-doctor", specifier: "oxlint-plugin-react-doctor" },
  ],
  categories: {
    correctness: "error",
    suspicious: "warn",
  },
  rules: {
    ...TANSTACK_START_RULES,
    ...TANSTACK_QUERY_RULES,
    ...pluginQuery.configs.recommendedStrict.rules,
    "react/react-in-jsx-scope": "off",
    "import/no-unassigned-import": [
      "warn",
      {
        allow: ["**/*.css", "fake-indexeddb/auto", "@tanstack/react-start/client-only"],
      },
    ],
    "jsx-a11y/prefer-tag-over-role": "off", // temporarily disabling this until I know how to change shadcn components to use semantic tags instead of divs with roles
    "react/purity": "off", // similar reason to above, not sure how to solve it yet
    "no-underscore-dangle": ["warn", { allow: ["_sum", "_max"] }],
  },
  settings: {
    "react-doctor": {
      capabilities: ["react-compiler"],
    },
  },
  ignorePatterns: ["cloudflare-env.d.ts", "src/routeTree.gen.ts"],
  overrides: [
    {
      files: ["**/*.{test,spec}.{ts,tsx}"],
      plugins: ["vitest"],
    },
  ],
});
