// RSS(note-rss)와 llms.txt(seo)가 함께 쓰는 최신 노트 목록.
import type { ProcessedContent } from "@quartz-community/types"
import { getListDate } from "./noteMeta"
import { isListedNote } from "./notes"

export interface FeedItem {
  slug: string
  title: string
  description: string
  date: Date
}

/** 목록 노트를 작성일 최신순(같으면 제목순)으로. */
export function recentNotes(content: ProcessedContent[], limit: number): FeedItem[] {
  const items: FeedItem[] = []
  for (const [, file] of content) {
    const data = file.data as Record<string, any>
    const slug = data.slug as string | undefined
    if (!isListedNote({ slug, unlisted: data.unlisted, frontmatter: data.frontmatter })) continue
    const date = getListDate(data) ?? data.dates?.modified
    if (!(date instanceof Date)) continue
    items.push({
      slug: slug as string,
      title: (data.frontmatter?.title as string | undefined) ?? (slug as string),
      description: (data.description as string | undefined) ?? "",
      date,
    })
  }
  items.sort((a, b) => b.date.getTime() - a.date.getTime() || a.title.localeCompare(b.title))
  return items.slice(0, limit)
}
