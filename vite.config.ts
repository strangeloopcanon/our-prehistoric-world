import { defineConfig } from "vite";

export default defineConfig({
  root: ".",
  publicDir: "public",
  base: "/our-prehistoric-world/",
  build: {
    outDir: "dist",
  },
  server: {
    open: true,
  },
});
