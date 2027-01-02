// src/index.ts
import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import { h } from "preact";
var FONT_FILE = "static/fonts/hahmlet.woff2";
var SOURCE = fileURLToPath(new URL("../font/Hahmlet-wght.ttf", import.meta.url));
var WEIGHTS = [400, 700, 900];
var LATIN = `ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789 .,!?'"-\u2013\u2014:()/&`;
function family(spec, weights, italic) {
  const s = typeof spec === "string" ? { name: spec } : spec;
  const w = s.weights ?? weights;
  const ital = s.includeItalic ?? italic;
  const tuples = ital ? [0, 1].flatMap((i) => w.map((v) => `${i},${v}`)) : w.map(String);
  const axes = `${ital ? "ital," : ""}wght@${tuples.join(";")}`;
  return `family=${encodeURIComponent(s.name)}:${axes}`;
}
function head(ctx) {
  const cfg = ctx.cfg.configuration;
  const { typography } = cfg.theme;
  const base = new URL(`https://${cfg.baseUrl ?? "localhost"}`).pathname.replace(/\/$/, "");
  const google = "https://fonts.googleapis.com/css2?";
  const text = encodeURIComponent(`${cfg.pageTitle}${LATIN}`);
  const title = typeof typography.title === "string" ? typography.title : typography.title.name;
  const faces = WEIGHTS.map(
    (w) => `@font-face{font-family:"Hahmlet";font-style:normal;font-weight:${w};font-display:swap;src:url("${base}/${FONT_FILE}") format("woff2")}`
  ).join("");
  const link = (href) => h("link", { rel: "stylesheet", href, "data-persist": true });
  return [
    h("link", { rel: "preconnect", href: "https://fonts.gstatic.com", "data-persist": true }),
    h("style", { "data-persist": true, dangerouslySetInnerHTML: { __html: faces } }),
    link(
      `${google}${family(typography.body, [400, 600], true)}&${family(typography.code, [400, 600], false)}&display=swap`
    ),
    link(`${google}family=${encodeURIComponent(title)}&text=${text}&display=swap`)
  ];
}
async function collect(output) {
  const chars = new Set(LATIN);
  for (let c = 32; c < 127; c++) chars.add(String.fromCharCode(c));
  const files = await fs.readdir(output, { recursive: true });
  for (const file of files) {
    if (!/\.(html|js|css)$/.test(file)) continue;
    const text = (await fs.readFile(path.join(output, file), "utf8")).replace(/\\u([0-9a-fA-F]{4})/g, (_, x) => String.fromCharCode(parseInt(x, 16))).replace(/&#x([0-9a-fA-F]+);/g, (_, x) => String.fromCodePoint(parseInt(x, 16)));
    for (const ch of text) chars.add(ch);
  }
  return [...chars].filter((ch) => ch >= " ").join("");
}
async function emitSubset(ctx) {
  const { default: subsetFont } = await import("subset-font").catch((err) => {
    throw new Error(`subset-font \uB85C\uB4DC \uC2E4\uD328 \u2014 plugins/hahmlet-subset\uC5D0\uC11C npm install (${err.message})`);
  });
  const text = await collect(ctx.argv.output);
  const font = await subsetFont(await fs.readFile(SOURCE), text, {
    targetFormat: "woff2",
    variationAxes: { wght: { min: WEIGHTS[0], max: WEIGHTS.at(-1) } }
  });
  const file = path.join(ctx.argv.output, FONT_FILE);
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, font);
  console.log(`[hahmlet-subset] ${[...text].length}\uC790 \u2192 ${Math.round(font.length / 1024)}KB`);
  return [file];
}
var HahmletSubset = () => ({
  name: "HahmletSubset",
  externalResources: (ctx) => ({ additionalHead: head(ctx) }),
  emit: (ctx) => emitSubset(ctx),
  partialEmit: (ctx) => emitSubset(ctx)
});
var src_default = HahmletSubset;
export {
  src_default as default
};
//# sourceMappingURL=index.js.map