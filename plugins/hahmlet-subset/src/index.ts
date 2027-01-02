import fs from "node:fs/promises"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { h } from "preact"
import type { BuildCtx, FilePath, QuartzEmitterPlugin } from "@quartz-community/types"

// Hahmlet은 빌드 결과에 나온 글자만 잘라 자체 호스팅하고, 코어가 싣던 나머지 Google Fonts 링크도 여기서 낸다.
// 주의: theme.fontOrigin이 "local"이어야 한다 — "googleFonts"면 코어가 전체 Hahmlet을 또 싣는다.

const FONT_FILE = "static/fonts/hahmlet.woff2"
const SOURCE = fileURLToPath(new URL("../font/Hahmlet-wght.ttf", import.meta.url))
/** CSS가 요청하는 굵기 — 면을 나눠야 600·620 요청이 기존처럼 700 면으로 간다 */
const WEIGHTS = [400, 700, 900]
const LATIN =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789 .,!?'\"-–—:()/&"

type Spec = string | { name: string; weights?: number[]; includeItalic?: boolean }

function family(spec: Spec, weights: number[], italic: boolean): string {
  const s = typeof spec === "string" ? { name: spec } : spec
  const w = s.weights ?? weights
  const ital = s.includeItalic ?? italic
  const tuples = ital ? [0, 1].flatMap((i) => w.map((v) => `${i},${v}`)) : w.map(String)
  const axes = `${ital ? "ital," : ""}wght@${tuples.join(";")}`
  return `family=${encodeURIComponent(s.name)}:${axes}`
}

function head(ctx: BuildCtx) {
  const cfg = ctx.cfg.configuration
  const { typography } = (cfg as unknown as { theme: { typography: Record<string, Spec> } }).theme
  const base = new URL(`https://${cfg.baseUrl ?? "localhost"}`).pathname.replace(/\/$/, "")
  const google = "https://fonts.googleapis.com/css2?"
  const text = encodeURIComponent(`${cfg.pageTitle}${LATIN}`)
  const title = typeof typography.title === "string" ? typography.title : typography.title!.name
  const faces = WEIGHTS.map(
    (w) =>
      `@font-face{font-family:"Hahmlet";font-style:normal;font-weight:${w};font-display:swap;src:url("${base}/${FONT_FILE}") format("woff2")}`,
  ).join("")
  const link = (href: string) => h("link", { rel: "stylesheet", href, "data-persist": true })
  return [
    h("link", { rel: "preconnect", href: "https://fonts.gstatic.com", "data-persist": true }),
    h("style", { "data-persist": true, dangerouslySetInnerHTML: { __html: faces } }),
    link(
      `${google}${family(typography.body!, [400, 600], true)}&${family(typography.code!, [400, 600], false)}&display=swap`,
    ),
    link(`${google}family=${encodeURIComponent(title)}&text=${text}&display=swap`),
  ]
}

/** 출력 디렉터리의 HTML·JS·CSS에 나오는 모든 글자(이스케이프 포함) */
async function collect(output: string): Promise<string> {
  const chars = new Set<string>(LATIN)
  for (let c = 0x20; c < 0x7f; c++) chars.add(String.fromCharCode(c))
  const files = await fs.readdir(output, { recursive: true })
  for (const file of files) {
    if (!/\.(html|js|css)$/.test(file)) continue
    const text = (await fs.readFile(path.join(output, file), "utf8"))
      .replace(/\\u([0-9a-fA-F]{4})/g, (_, x) => String.fromCharCode(parseInt(x, 16)))
      .replace(/&#x([0-9a-fA-F]+);/g, (_, x) => String.fromCodePoint(parseInt(x, 16)))
    for (const ch of text) chars.add(ch)
  }
  return [...chars].filter((ch) => ch >= " ").join("")
}

// HTML은 PageTypeDispatcher가 먼저 쓰므로 이 시점엔 출력에 전부 있다.
async function emitSubset(ctx: BuildCtx): Promise<FilePath[]> {
  const { default: subsetFont } = await import("subset-font").catch((err: Error) => {
    throw new Error(`subset-font 로드 실패 — plugins/hahmlet-subset에서 npm install (${err.message})`)
  })
  const text = await collect(ctx.argv.output)
  const font = await subsetFont(await fs.readFile(SOURCE), text, {
    targetFormat: "woff2",
    variationAxes: { wght: { min: WEIGHTS[0]!, max: WEIGHTS.at(-1)! } },
  })
  const file = path.join(ctx.argv.output, FONT_FILE)
  await fs.mkdir(path.dirname(file), { recursive: true })
  await fs.writeFile(file, font)
  console.log(`[hahmlet-subset] ${[...text].length}자 → ${Math.round(font.length / 1024)}KB`)
  return [file as FilePath]
}

const HahmletSubset: QuartzEmitterPlugin = () => ({
  name: "HahmletSubset",
  externalResources: (ctx: BuildCtx) => ({ additionalHead: head(ctx) }),
  emit: (ctx) => emitSubset(ctx),
  partialEmit: (ctx) => emitSubset(ctx),
})

export default HahmletSubset
