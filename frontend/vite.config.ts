import { defineConfig } from "vite";

export default defineConfig({
  server: {
    proxy: {
      "/api": "http://harshithaharsh.duckdns.org:3000",
    },
  },
});
