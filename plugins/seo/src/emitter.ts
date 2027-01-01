import fs from "node:fs/promises"
import path from "node:path"
import { AliasRedirects } from "@quartz-community/alias-redirects"
import type {
  BuildCtx,
  FilePath,
  ProcessedContent,
  QuartzEmitterPlugin,
} from "@quartz-community/types"
import { recentNotes } from "../../_shared/feed"
import { getSeriesEntries, seriesOf, type SeriesFile } from "../../_shared/series"
import { topicAnchor, TOPICS } from "../../_shared/topics"
import { canonicalUrl, POLICY_SLUG, resolveOptions, type SeoOptions } from "./meta"

function robotsTxt(base: string, opts: SeoOptions): string {
  const signals = Object.entries(opts.signals)
    .map(([k, v]) => `${k}=${v}`)
    .join(", ")
  const blocked = opts.blockedBots.length
    ? `${opts.blockedBots.map((b) => `User-agent: ${b}`).join("\n")}\nDisallow: /\n\n`
    : ""
  return `# ${base} — AI use policy: ${canonicalUrl(base, POLICY_SLUG)}
User-agent: *
Content-Signal: ${signals}
Allow: /
Disallow: /static/contentIndex.json

${blocked}Sitemap: https://${base}/sitemap.xml
`
}

const headersFile = (opts: SeoOptions): string =>
  opts.noindexHosts.map((host) => `https://${host}/*\n  X-Robots-Tag: noindex\n`).join("\n")

const oneLine = (s: string) => s.replace(/\s+/g, " ").replace(/[[\]]/g, "\\$&").trim()

function llmsTxt(ctx: BuildCtx, content: ProcessedContent[], opts: SeoOptions): string {
  const { baseUrl: base = "", pageTitle = "" } = ctx.cfg.configuration
  const all = content.map((c) => c[1].data) as unknown as SeriesFile[]
  const link = (title: string, slug: string) => `[${oneLine(title)}](${canonicalUrl(base, slug)})`
  const intro = all.find((f) => f.slug === "index")?.frontmatter?.description

  const topics = TOPICS.map(
    (t) => `- [${t.label}](${canonicalUrl(base, "topics")}#${topicAnchor(t.key)})`,
  )
  const present = new Set(all.map(seriesOf).filter(Boolean))
  const order = [...new Set([...Object.keys(opts.seriesTitles), ...present])]
  const series = order.flatMap((key) => {
    const entries = getSeriesEntries(key, all)
    const first = entries[0]
    if (!first) return []
    const title = opts.seriesTitles[key] ?? key
    return [`- ${link(title, first.file.slug as string)}: ${entries.length} notes`]
  })
  const notes = recentNotes(content, opts.llmsNotes).map(
    (n) => `- ${link(n.title, n.slug)}${n.description ? `: ${oneLine(n.description)}` : ""}`,
  )

  return `# ${pageTitle}
${intro ? `\n> ${oneLine(String(intro))}\n` : ""}
## Topics

${topics.join("\n")}

## Series

${series.join("\n")}

## Recent notes

${notes.join("\n")}

## Policy

- ${link("Source Policy", POLICY_SLUG)}: citation, corrections, license and AI use
`
}

async function write(ctx: BuildCtx, name: string, body: string): Promise<FilePath> {
  const out = path.join(ctx.argv.output, name)
  await fs.mkdir(path.dirname(out), { recursive: true })
  await fs.writeFile(out, body)
  return out as FilePath
}

/** 코어 Head의 og:url(`/index`·`x/index`)을 canonical과 같은 값으로 바꾸고, 수식 없는 페이지의 KaTeX CSS를 비차단으로. */
async function fixSocialUrls(ctx: BuildCtx, content: ProcessedContent[]): Promise<void> {
  const base = ctx.cfg.configuration.baseUrl ?? ""
  await Promise.all(
    content.map(async ([, file]) => {
      const slug = (file.data as { slug?: string }).slug
      if (!slug) return
      const out = path.join(ctx.argv.output, `${slug}.html`)
      const html = await fs.readFile(out, "utf8").catch(() => undefined)
      if (!html) return
      const url = canonicalUrl(base, slug)
      let fixed = html.replace(
        /(<meta property="(?:og|twitter):url" content=")[^"]*(")/g,
        (_, head, tail) => `${head}${url}${tail}`,
      )
      // 수식 없는 페이지는 KaTeX CSS가 렌더를 막지 않게 — 빼면 SPA 이동·미리보기의 수식이 깨진다(data-persist).
      if (!fixed.includes('class="katex')) {
        fixed = fixed.replace(
          /(<link href="[^"]*\/katex\.min\.css" rel="stylesheet")/,
          `$1 media="print" onload="this.media='all'"`,
        )
      }
      if (fixed !== html) await fs.writeFile(out, fixed)
    }),
  )
}

/** 별칭 페이지는 noindex만 남긴다(canonical과 함께 두면 신호가 섞인다). 반환: `_redirects` 한 쌍. */
async function cleanRedirect(
  ctx: BuildCtx,
  file: FilePath,
  lang: string,
): Promise<[string, string] | undefined> {
  const html = await fs.readFile(file, "utf8")
  await fs.writeFile(
    file,
    html
      .replace(/<link rel="canonical"[^>]*>\n/, "")
      .replace('<html lang="en-us">', `<html lang="${lang}">`),
  )
  const target = html.match(/http-equiv="refresh" content="0; url=([^"]+)"/)?.[1]
  if (!target) return undefined
  const from = "/" + path.relative(ctx.argv.output, file).split(path.sep).join("/").replace(/\.html$/, "")
  return [from, path.posix.resolve(path.posix.dirname(from), target)]
}

/** 별칭을 서버 301로 — 주의: Cloudflare 문서가 비ASCII 경로 매칭 규칙을 밝히지 않아 원문·인코딩 두 줄을 낸다. */
function redirectsFile(pairs: [string, string][]): string {
  const lines = new Set<string>()
  for (const [from, to] of pairs) {
    const dest = encodeURI(to)
    lines.add(`${from} ${dest} 301`)
    lines.add(`${encodeURI(from)} ${dest} 301`)
  }
  return [...lines].join("\n") + "\n"
}

/**
 * robots.txt·llms.txt·_headers·_redirects를 내고 og:url을 바로잡는다. 주의: partialEmit(serve)에선 바뀐 별칭만 와서 _redirects가 불완전하다 — 배포본은 전체 build로.
 * 별칭 리다이렉트는 업스트림 생성 로직을 감싼다 — 주의: 그래서 `alias-redirects` 플러그인은 꺼 둬야 한다.
 */
export const SeoEmitter: QuartzEmitterPlugin<Partial<SeoOptions>> = (userOpts) => {
  const opts = resolveOptions(userOpts)
  const aliases = AliasRedirects() as any

  const emitSite = async (
    ctx: BuildCtx,
    content: ProcessedContent[],
    redirects: [string, string][],
  ): Promise<FilePath[]> => {
    await fixSocialUrls(ctx, content)
    const base = ctx.cfg.configuration.baseUrl ?? ""
    const headers = path.join(ctx.argv.output, "_headers")
    // 원고에서 복사된 _headers가 있으면 뒤에 붙인다.
    const existing = await fs.readFile(headers, "utf8").catch(() => "")
    const rules = headersFile(opts)
    return Promise.all([
      write(ctx, "robots.txt", robotsTxt(base, opts)),
      write(ctx, "llms.txt", llmsTxt(ctx, content, opts)),
      write(ctx, "_headers", existing.includes(rules) ? existing : `${existing}${rules}`),
      write(ctx, "_redirects", redirectsFile(redirects)),
      ...(opts.indexNowKey ? [write(ctx, `${opts.indexNowKey}.txt`, opts.indexNowKey)] : []),
    ])
  }

  return {
    name: "Seo",
    async *emit(ctx, content, resources) {
      const redirects: [string, string][] = []
      for await (const file of aliases.emit(ctx, content, resources)) {
        const pair = await cleanRedirect(ctx, file, opts.lang)
        if (pair) redirects.push(pair)
        yield file
      }
      yield* await emitSite(ctx, content, redirects)
    },
    async *partialEmit(ctx, content, resources, changeEvents) {
      const redirects: [string, string][] = []
      for await (const file of aliases.partialEmit(ctx, content, resources, changeEvents)) {
        const pair = await cleanRedirect(ctx, file, opts.lang)
        if (pair) redirects.push(pair)
        yield file
      }
      yield* await emitSite(ctx, content, redirects)
    },
  }
}
