import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      // anything starting with /api will be sent to the Express server
      "/api": "http://localhost:3000",
    },
  },
});
