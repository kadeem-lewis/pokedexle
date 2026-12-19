import { defineConfig } from "oxfmt";

export default defineConfig({
  sortTailwindcss: {
    stylesheet: "./src/styles.css",
    functions: ["tv", "cn"],
  },
});
