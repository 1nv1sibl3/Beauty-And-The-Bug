import { defineConfig } from "vite";
export default defineConfig({
  base: "./",
  server: { watch: { ignored: ["**/.preview/**", "**/test-results/**"] } },
});
