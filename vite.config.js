// Configuración de Vite.
// Para vanilla JS basta con lo mínimo; Vite detecta index.html automáticamente.
import { defineConfig } from "vite";

export default defineConfig({
  // base: "./" hace que la build generada en dist/ funcione al abrirse
  // directamente desde el sistema de archivos o desde cualquier subruta.
  base: "./",
  server: {
    port: 5173,
    open: true, // abre el navegador al arrancar `npm run dev`
  },
  build: {
    outDir: "dist",
    sourcemap: true,
  },
});
