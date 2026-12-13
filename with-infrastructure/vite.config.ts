import { defineConfig } from "vite";

export default defineConfig({
  // относительные пути в собранном index.html: сборку можно открыть
  // не только с сервера, но и просто из папки dist/
  base: "./",

  build: {
    outDir: "dist",
    emptyOutDir: true,
  },

  server: {
    // без этого Vite слушает только IPv6 ([::1]), и браузеры на Windows,
    // которые стучатся на 127.0.0.1, получают «соединение отклонено»
    host: "127.0.0.1",
    port: 5173,
    open: true,
  },
});
