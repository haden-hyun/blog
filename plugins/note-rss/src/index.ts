import fs from "node:fs/promises"
import path from "node:path"
import type {
  BuildCtx,
  FilePath,
  FullSlug,
  ProcessedContent,
  QuartzEmitterPlugin,
} from "@quartz-community/types"
import { recentNotes } from "../../_shared/feed"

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

function buildFeed(ctx: BuildCtx, content: ProcessedContent[], opts: NoteRssOptions): string {
  const cfg = ctx.cfg.configuration
  const base = cfg.baseUrl ?? ""
  const pageTitle = cfg.pageTitle ?? ""
  const items = recentNotes(content, opts.limit).map((i) => ({
    ...i,
    url: `https://${base}/${encodeURI(i.slug)}`,
  }))

  const body = items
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
      <description>Last ${items.length} notes on ${escapeXml(pageTitle)}</description>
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
