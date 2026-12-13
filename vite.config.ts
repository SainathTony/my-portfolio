import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Shown in the footer ("last updated …"). Computed once per build, so the SSR and client
// bundles of the same `yarn build` agree and the date can never go stale.
const BUILD_DATE = new Date().toLocaleDateString("en-GB", { month: "short", year: "numeric", timeZone: "Asia/Kolkata" });

const inPackage = (id: string, ...names: string[]) => names.some((n) => id.includes(`/node_modules/${n}/`));

// https://vite.dev/config/
export default defineConfig(({ isSsrBuild }) => ({
  base: "/my-portfolio/",
  plugins: [react()],
  define: {
    __BUILD_DATE__: JSON.stringify(BUILD_DATE),
  },
  build: {
    rollupOptions: isSsrBuild
      ? {}
      : {
          output: {
            // three.js is only reached through the lazy paper-plane chunk, so it stays off the critical path.
            // Function form, so react-dom/client and scheduler land in `vendor` too (the object form only
            // caught react-dom's index), keeping the app chunk small and the libraries long-cached.
            manualChunks: (id) => {
              if (inPackage(id, "react", "react-dom", "scheduler")) return "vendor";
              if (inPackage(id, "framer-motion", "motion-dom", "motion-utils")) return "motion";
              return undefined;
            },
          },
        },
    chunkSizeWarningLimit: 600,
    target: "es2019",
    minify: isSsrBuild ? false : "terser",
    terserOptions: {
      compress: {
        drop_console: true,
        drop_debugger: true,
      },
    },
  },
  optimizeDeps: {
    include: ["react", "react-dom", "framer-motion", "three"],
  },
}));
