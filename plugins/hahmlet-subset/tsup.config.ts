import { defineConfig } from "tsup"

export default defineConfig({
  entry: { index: "src/index.ts" },
  format: ["esm"],
  dts: true,
  tsconfig: "tsconfig.build.json",
  sourcemap: true,
  clean: true,
  target: "es2022",
  splitting: false,
  // subset-font은 wasm을 자기 경로에서 읽으므로 번들하지 않는다.
  external: ["preact", "subset-font"],
  outDir: "dist",
  platform: "node",
})
