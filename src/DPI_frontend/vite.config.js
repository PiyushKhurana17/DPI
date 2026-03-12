import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  build: {
    target: "es2020",
  },
  resolve: {
    dedupe: [
      "@dfinity/agent",
      "@dfinity/principal",
      "@dfinity/candid",
      "@dfinity/auth-client",
    ],
  },
  optimizeDeps: {
    include: [
      "simple-cbor",
      "buffer",
      "process",
      "@noble/curves/bls12-381",
    ],
  },
  define: {
    global: "globalThis",
  },
});
