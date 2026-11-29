import { defineConfig } from "vite";
import streamQuranAudio from "./api/quran-audio.js";

function mountQuranAudio(server) {
  server.middlewares.use("/api/quran-audio", streamQuranAudio);
}

export default defineConfig({
  plugins: [{
    name: "quran-audio",
    configureServer: mountQuranAudio,
    configurePreviewServer: mountQuranAudio,
  }],
});
