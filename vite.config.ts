import { defineConfig } from "vite";
import { cloudflare } from "@cloudflare/vite-plugin";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import viteTsConfigPaths from "vite-tsconfig-paths";
import { sentryTanstackStart } from "@sentry/tanstackstart-react/vite";

export default defineConfig({
  plugins: [
    cloudflare({ viteEnvironment: { name: "ssr" } }),
    viteTsConfigPaths(),
    tailwindcss(),
    tanstackStart(),
    viteReact({
      compiler: true,
    }),
    sentryTanstackStart({
      org: "kadeem-lewis",
      project: "pokedexle",
      authToken: process.env.SENTRY_AUTH_TOKEN,
      sourcemaps: {
        upload: false,
        injectDebugIds: false,
      },
    }),
  ],
});
