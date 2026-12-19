import { defineConfig } from "oxfmt";

export default defineConfig({
  sortTailwindcss: {
    stylesheet: "./src/styles/globals.css",
    functions: ["tv", "cn"],
  },
});
