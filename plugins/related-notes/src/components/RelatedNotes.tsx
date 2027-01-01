import type { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps, QuartzPluginData } from "@quartz-community/types"
import { getNoteDates } from "../../../_shared/noteMeta"
import { folderTitle, isFolderMirrorTag, isListedNote } from "../../../_shared/notes"
import { resolveRelative } from "../../../_shared/path"
import { seriesIndexOf, seriesOf } from "../../../_shared/series"
import { pickMoreIn, type MoreInNote } from "./moreIn"
import { scoreRelated } from "./score"
import style from "./styles/relatedNotes.scss"

type FileData = QuartzPluginData & Record<string, unknown>

export interface RelatedNotesOptions {
  /** 폴더 표시명. quartz.config.yaml의 `&folderTitles` 앵커를 받는다. */
  folderTitles: Record<string, string>
  /** 뽑는 최대 행 수. */
  limit: number
}

const defaultOptions: RelatedNotesOptions = { folderTitles: {}, limit: 3 }

const HANGUL = /[\u3131-\u318e\uac00-\ud7a3]/

const tagsOf = (f: FileData): string[] => {
  const raw = (f.frontmatter as { tags?: unknown } | undefined)?.tags
  return Array.isArray(raw) ? raw.map(String) : typeof raw === "string" && raw.trim() ? [raw.trim()] : []
}

/**
 * 글 끝 이어 읽기 `More in <폴더>` — 같은 폴더의 가까운 작성일 글부터 3행(규칙: pickMoreIn).
 * 같은 시리즈·Backlinks에 나온 글은 뺀다. 후보가 없으면 그리지 않는다.
 */
export default ((userOpts?: Partial<RelatedNotesOptions>) => {
  const opts = { ...defaultOptions, ...userOpts }

  const RelatedNotes: QuartzComponent = ({ fileData, allFiles }: QuartzComponentProps) => {
    const current = fileData as FileData
    const slug = current.slug as string | undefined
    if (!slug || !isListedNote(current)) return null

    const files = allFiles as FileData[]
    // 주의: Backlinks 컴포넌트와 같은 판정(unlisted 제외, links 포함)이어야 중복이 정확히 빠진다.
    const backlinkSlugs = new Set(
      files.filter((f) => f.unlisted !== true && (f.links as string[] | undefined)?.includes(slug)).map((f) => f.slug as string),
    )

    const toNote = (f: FileData): MoreInNote => {
      const s = f.slug as string
      const segs = s.split("/").slice(0, -1)
      const created = getNoteDates(f).created?.getTime() ?? 0
      return {
        slug: s,
        title: String(f.frontmatter?.title ?? s),
        desc: String((f.description as string | undefined) ?? f.frontmatter?.description ?? ""),
        folder: segs.join("/"),
        topic: segs[0] ?? "",
        path: segs.map((_, i) => folderTitle(segs.slice(0, i + 1).join("/"), opts.folderTitles)),
        series: seriesOf(f),
        ep: seriesIndexOf(f),
        created,
        tags: tagsOf(f).filter((t) => !isFolderMirrorTag(s, t)),
      }
    }

    const listed = files.filter((f) => isListedNote(f))
    const self = listed.find((f) => f.slug === slug)
    if (!self) return null
    const note = toNote(self)
    const pool = listed.filter((f) => f.slug === slug || !backlinkSlugs.has(f.slug as string)).map(toNote)
    const scores = new Map(
      scoreRelated(
        { ...note, links: (self.links as string[] | undefined) ?? [], seriesIndex: note.ep },
        pool.map((n) => ({ ...n, links: (files.find((f) => f.slug === n.slug)?.links as string[] | undefined) ?? [], seriesIndex: n.ep })),
        backlinkSlugs,
      ).map((r) => [r.note.slug, r.score] as const),
    )

    const result = pickMoreIn(note, pool, (n) => scores.get(n.slug) ?? 0, opts.limit)
    if (!result) return null

    const total = listed.filter((f) => `${(f.slug as string).split("/").slice(0, -1).join("/")}/`.startsWith(`${result.label}/`)).length
    const depth = result.label.split("/").length

    return (
      <section class="more-in" aria-labelledby="more-in-label">
        <h3 id="more-in-label">
          More in <span class={HANGUL.test(result.labelName) ? "more-in-name more-in-ko" : "more-in-name"}>{result.labelName}</span>
        </h3>
        <a class="more-in-all" href={resolveRelative(slug, `${result.label}/index`)}>
          All {total} notes →
        </a>
        <ol>
          {result.picks.map((p) => (
            <li>
              <a href={resolveRelative(slug, p.slug)}>
                <span class="more-in-title">{p.title}</span>
                {p.desc && <span class="more-in-desc">{p.desc}</span>}
              </a>
              {p.folder !== note.folder && p.path.length > depth && <span class="more-in-path">{p.path.slice(depth).join(" › ")}</span>}
            </li>
          ))}
        </ol>
      </section>
    )
  }

  RelatedNotes.css = style
  return RelatedNotes
}) satisfies QuartzComponentConstructor<Partial<RelatedNotesOptions>>
