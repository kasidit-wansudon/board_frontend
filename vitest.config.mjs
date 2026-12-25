import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const path = (relative) => fileURLToPath(new URL(relative, import.meta.url));

export default defineConfig({
  oxc: { jsx: { runtime: "automatic" } },
  resolve: {
    alias: {
      "@png": path("./public/images/png"),
      "@svg": path("./public/svg"),
      "@": path("./src"),
    },
  },
  test: {
    environment: "happy-dom",
    include: ["test/**/*.test.jsx"],
  },
});
