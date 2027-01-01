import fs from "node:fs/promises"
import path from "node:path"
import type {
  BuildCtx,
  FilePath,
  FullSlug,
  ProcessedContent,
  QuartzEmitterPlugin,
} from "@quartz-community/types"
import { getListDate } from "../../_shared/noteMeta"
import { isListedNote } from "../../_shared/notes"

export interface NoteRssOptions {
  /** 피드에 담을 최근 노트 수 */
  limit: number
  /** 출력 슬러그(`index` → `/index.xml`) */
  slug: string
}

const defaultOptions: NoteRssOptions = { limit: 30, slug: "index" }

const escapeXml = (s: string): string =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;")

// CDATA 안에 `]]>`가 있으면 끊긴다.
const cdata = (s: string): string => `<![CDATA[${s.replace(/\]\]>/g, "]]]]><![CDATA[>")}]]>`

type Item = { title: string; url: string; description: string; date: Date }

function buildFeed(ctx: BuildCtx, content: ProcessedContent[], opts: NoteRssOptions): string {
  const cfg = ctx.cfg.configuration
  const base = cfg.baseUrl ?? ""
  const pageTitle = cfg.pageTitle ?? ""

  const items: Item[] = []
  for (const [, file] of content) {
    const data = file.data as Record<string, any>
    const slug = data.slug as string | undefined
    if (!isListedNote({ slug, unlisted: data.unlisted, frontmatter: data.frontmatter })) continue
    const date = getListDate(data) ?? data.dates?.modified
    if (!(date instanceof Date)) continue
    items.push({
      title: (data.frontmatter?.title as string | undefined) ?? slug ?? "",
      url: `https://${base}/${encodeURI(slug as string)}`,
      description: (data.description as string | undefined) ?? "",
      date,
    })
  }
  items.sort((a, b) => b.date.getTime() - a.date.getTime() || a.title.localeCompare(b.title))

  const body = items
    .slice(0, opts.limit)
    .map(
      (i) => `<item>
    <title>${escapeXml(i.title)}</title>
    <link>${i.url}</link>
    <guid>${i.url}</guid>
    <description>${cdata(i.description)}</description>
    <pubDate>${i.date.toUTCString()}</pubDate>
  </item>`,
    )
    .join("")

  return `<?xml version="1.0" encoding="UTF-8" ?>
<rss version="2.0">
    <channel>
      <title>${escapeXml(pageTitle)}</title>
      <link>https://${base}</link>
      <description>Last ${Math.min(opts.limit, items.length)} notes on ${escapeXml(pageTitle)}</description>
      <generator>Quartz -- quartz.jzhao.xyz</generator>
      ${body}
    </channel>
  </rss>`
}

const NoteRss: QuartzEmitterPlugin<Partial<NoteRssOptions>> = (userOpts) => {
  const opts: NoteRssOptions = { ...defaultOptions, ...userOpts }

  const emitAll = async (ctx: BuildCtx, content: ProcessedContent[]): Promise<FilePath[]> => {
    const out = path.join(ctx.argv.output, `${opts.slug as FullSlug}.xml`)
    await fs.mkdir(path.dirname(out), { recursive: true })
    await fs.writeFile(out, buildFeed(ctx, content, opts))
    return [out as FilePath]
  }

  return {
    name: "NoteRss",
    emit: (ctx, content) => emitAll(ctx, content),
    partialEmit: (ctx, content) => emitAll(ctx, content),
  }
}

export default NoteRss
