import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import tailwindcss from "@tailwindcss/vite";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      output: {
        // Firebase Auth is large and rarely changes: its own chunk stays cached across deploys.
        manualChunks: { firebase: ["firebase/app", "firebase/auth"] },
      },
    },
  },
});
