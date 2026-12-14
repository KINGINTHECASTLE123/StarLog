import { defineConfig } from "vite";
import { svelte } from "@sveltejs/vite-plugin-svelte";

export default defineConfig({
  plugins: [svelte()],
  server: {
    proxy: {
      "/api": {
        target: "http://localhost:9090",
      },
      "/socket.io": {
        target: "ws://localhost:9090",
        ws: true,
      },
    },
  },
});
