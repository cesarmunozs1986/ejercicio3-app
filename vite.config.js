import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Rutas relativas para que funcione en Netlify y dentro de Cordova
export default defineConfig({
  base: "./",
  plugins: [react()]
});
