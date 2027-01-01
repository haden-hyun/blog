import type {
  FullSlug,
  PageMatcher,
  QuartzPageTypePlugin,
  VirtualPage,
} from "@quartz-community/types"
import { getNoteDates, toDate } from "../../_shared/noteMeta"
import { isListedNote, isRealNote, plural } from "../../_shared/notes"
import { getSeriesEntries, seriesOf, type SeriesFile } from "../../_shared/series"
import { folderNameResolver } from "../../_shared/topicIndex"
import { TOPICS } from "../../_shared/topics"
import SourcePolicy from "./components/SourcePolicy"
import { canonicalUrl, POLICY_SLUG, resolveOptions, type SeoOptions } from "./meta"

const neverMatch: PageMatcher = () => false
const DESCRIPTION_MAX = 160

/** 첫 문단 요약 — 코드·수식 블록은 <p>가 아니라 자연히 빠진다. */
function firstParagraph(node: any): string {
  if (node.type === "element" && node.tagName === "p") {
    const text = textOf(node).replace(/\s+/g, " ").trim()
    if (text) return text
  }
  for (const child of node.children ?? []) {
    const found = firstParagraph(child)
    if (found) return found
  }
  return ""
}

const textOf = (node: any): string =>
  node.type === "text" ? node.value : (node.children ?? []).map(textOf).join("")

function clip(text: string): string {
  if (text.length <= DESCRIPTION_MAX) return text
  const cut = text.slice(0, DESCRIPTION_MAX - 1)
  const space = cut.lastIndexOf(" ")
  return `${space > 120 ? cut.slice(0, space) : cut}…`
}

interface Listing {
  /** 하위 목록 노트 */
  notes: SeriesFile[]
  description: string
}

/** 자동 생성 페이지(404·source-policy 제외)의 하위 노트와 설명. 노트면 undefined. */
function listingOf(
  slug: string,
  all: SeriesFile[],
  folderName: (path: string) => string,
  site: string,
): Listing | undefined {
  const listed = () => all.filter((f) => isListedNote(f))
  const describe = (notes: SeriesFile[], text: string) => ({
    notes,
    description: `${text} — ${site}`,
  })
  if (slug === "topics") {
    const notes = listed()
    return describe(notes, `${plural(notes.length, "note")} across ${TOPICS.length} topics`)
  }
  if (slug === "archive") {
    const notes = listed()
    return describe(notes, `All ${plural(notes.length, "note")} by year`)
  }
  const tagsOf = (f: SeriesFile) => ((f.frontmatter?.tags ?? []) as unknown[]).map(String)
  if (slug === "tags" || slug === "tags/index") {
    const notes = listed()
    return describe(notes, `Browse ${plural(notes.length, "note")} by tag`)
  }
  if (slug.startsWith("tags/")) {
    const tag = slug.slice("tags/".length).replace(/\/index$/, "")
    const notes = listed().filter((f) =>
      tagsOf(f).some((t) => t === tag || t.startsWith(tag + "/")),
    )
    return describe(notes, `${plural(notes.length, "note")} on ${tag}`)
  }
  if (slug.endsWith("/index")) {
    const folder = slug.slice(0, -"/index".length)
    const notes = listed().filter((f) => (f.slug as string).startsWith(folder + "/"))
    return describe(notes, `${plural(notes.length, "note")} on ${folderName(folder)}`)
  }
  return undefined
}

const latest = (notes: SeriesFile[]): Date | undefined =>
  notes.reduce<Date | undefined>((acc, f) => {
    const d = (f.dates as { modified?: Date } | undefined)?.modified
    return d && (!acc || d > acc) ? d : acc
  }, undefined)

/**
 * /source-policy 가상 페이지 + 모든 페이지의 렌더 직전 보정(lang·description·JSON-LD·lastmod).
 * 주의: 여기서 고친 fileData를 뒤따르는 ContentIndex(sitemap)가 읽는다.
 */
export const SeoPage: QuartzPageTypePlugin<Partial<SeoOptions>> = (userOpts) => {
  const opts = resolveOptions(userOpts)
  return {
    name: "SeoPage",
    priority: 1,
    match: neverMatch,
    generate() {
      const page: VirtualPage = {
        slug: POLICY_SLUG as unknown as FullSlug,
        title: "Source Policy",
        data: {},
      }
      return [page]
    },
    layout: "policy",
    body: () => SourcePolicy(opts),
    treeTransforms: (ctx) => [
      (root: any, slug: string, componentData: any) => {
        const data = componentData.fileData as Record<string, any>
        const { baseUrl: base = "", pageTitle: site = "" } = ctx.cfg.configuration as {
          baseUrl?: string
          pageTitle?: string
        }
        const all = componentData.allFiles as SeriesFile[]
        const folderName = folderNameResolver((componentData.ctx as { trie?: unknown }).trie)
        const frontmatter = (data.frontmatter ??= {})
        frontmatter.lang = opts.lang

        const listing = listingOf(slug, all, folderName, site)
        const current = String(
          frontmatter.socialDescription ?? frontmatter.description ?? data.description ?? "",
        ).trim()
        let description = current === "No description provided" ? "" : current
        if (slug === "404") description = `Page not found — ${site}`
        else if (slug === POLICY_SLUG) {
          description = `Citation, facts and interpretation, corrections, license and AI use policy — ${site}`
        } else if (!description) {
          description = listing?.description ?? clip(firstParagraph(root))
        }
        // 주의: description에 쓰면 목록 본문에 노출된다. Head만 읽는 socialDescription에 둔다.
        if (description !== current) frontmatter.socialDescription = description

        // 자동 생성 페이지의 lastmod = 하위 노트 최신 수정일(없으면 content-index가 빌드 시각을 쓴다).
        const updated =
          slug === POLICY_SLUG ? toDate(opts.policyUpdated) : latest(listing?.notes ?? [])
        if (updated && !data.dates) {
          data.dates = { created: updated, modified: updated, published: updated }
          data.defaultDateType = "modified"
        }

        const url = canonicalUrl(base, slug)
        const home = canonicalUrl(base, "index")
        const person = {
          "@type": "Person",
          name: opts.author,
          url: home,
          sameAs: opts.sameAs.map((l) => l.href),
        }
        if (slug === "index") {
          data.jsonLd = {
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "WebSite",
                name: site,
                url: home,
                inLanguage: opts.lang,
                publisher: person,
              },
              person,
            ],
          }
          return
        }
        if (!isRealNote(slug) || data.unlisted === true) return

        // 화면 메타 줄(note-specs)과 같은 날짜: Published = created, 그 뒤 개정·수정일 중 최신.
        const { created, revised, updated: edited } = getNoteDates(data)
        const published = created ?? revised
        const modified = latestOf(latestOf(published, revised), edited)
        const series = seriesOf(data as SeriesFile)
        const first = series ? getSeriesEntries(series, all)[0] : undefined
        const parts = slug.split("/")
        const crumbs = [
          { name: "Home", item: home },
          ...parts.slice(0, -1).map((_, i) => {
            const path = parts.slice(0, i + 1).join("/")
            return { name: folderName(path), item: canonicalUrl(base, `${path}/index`) }
          }),
          { name: String(frontmatter.title ?? slug), item: url },
        ]
        data.jsonLd = {
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "BlogPosting",
              headline: String(frontmatter.title ?? slug),
              description,
              datePublished: published?.toISOString(),
              dateModified: modified?.toISOString(),
              author: person,
              publisher: person,
              inLanguage: opts.lang,
              license: opts.licenseUrl || undefined,
              mainEntityOfPage: url,
              isPartOf: series
                ? {
                    "@type": "CreativeWorkSeries",
                    name: opts.seriesTitles[series] ?? series,
                    url: first ? canonicalUrl(base, first.file.slug as string) : undefined,
                  }
                : undefined,
            },
            {
              "@type": "BreadcrumbList",
              itemListElement: crumbs.map((c, i) => ({
                "@type": "ListItem",
                position: i + 1,
                ...c,
              })),
            },
          ],
        }
      },
    ],
  }
}

const latestOf = (a: Date | undefined, b: Date | undefined): Date | undefined =>
  a && b ? (a > b ? a : b) : (a ?? b)
