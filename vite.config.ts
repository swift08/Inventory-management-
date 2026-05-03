import { cloudflare } from "@cloudflare/vite-plugin";
import react from "@vitejs/plugin-react";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig, loadEnv } from "vite";
import tsconfigPaths from "vite-tsconfig-paths";

export default defineConfig(({ command, mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const port = Number(env.VITE_PORT || 5173);

  return {
    plugins: [
      tanstackStart(),
      react(),
      tailwindcss(),
      tsconfigPaths(),
      // Cloudflare plugin is build/runtime oriented and can break dev optimize flow.
      command === "build" ? cloudflare() : null,
    ].filter(Boolean),
    server: {
      port,
      strictPort: true,
    },
  };
});
