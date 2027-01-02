import { CustomOgImages, type SocialImageOptions } from "@quartz-community/og-image"
import type { BuildCtx, QuartzEmitterPlugin } from "@quartz-community/types"
import { formatYmd, getNoteDates } from "../../_shared/noteMeta"
import { isListedNote, isRealNote, plural } from "../../_shared/notes"
import { seriesLabel, seriesOf, type SeriesFile } from "../../_shared/series"
import { TOPIC_NAMES } from "../../_shared/topics"

export interface OgCardOptions {
  seriesTitles: Record<string, string>
  /** 홈 카드 — 로고가 띠와 제목에 두 번 나오지 않게 히어로 제목·소개를 쓴다 */
  homeTitle?: string
  homeDescription?: string
}

type Colors = Record<"light" | "lightgray" | "gray" | "darkgray" | "dark" | "secondary", string>

/** 제목 글자 수로 크기를 고른다 — 3줄 안에 들어가게. */
const titleSize = (title: string) => (title.length <= 14 ? 84 : title.length <= 28 ? 70 : 58)

type PageData = {
  slug?: string
  filePath?: string
  unlisted?: unknown
  frontmatter?: Record<string, unknown>
}

/** folder-listing·tag-listing이 만든 가상 페이지. 원고가 있는 index·태그 노트는 일반 카드 그대로. */
function listingKind(page: PageData): "folder" | "tag" | undefined {
  const slug = page.slug ?? ""
  if (page.filePath !== undefined) return undefined
  if (slug.startsWith("tags/")) return "tag"
  return slug.endsWith("/index") ? "folder" : undefined
}

/** 목록 페이지 slug → 노트 수. 페이지 본문의 집계와 같은 기준(unlisted 제외, 상위 폴더·태그 포함). */
function listingCounts(pages: PageData[]): Map<string, number> {
  const counts = new Map<string, number>()
  const add = (key: string) => counts.set(key, (counts.get(key) ?? 0) + 1)
  const prefixes = (path: string) => path.split("/").map((_, i, parts) => parts.slice(0, i + 1).join("/"))
  for (const page of pages) {
    if (!isListedNote(page)) continue
    for (const folder of prefixes(page.slug!).slice(0, -1)) add(`${folder}/index`)
    const tags = page.frontmatter?.tags
    const own = new Set(Array.isArray(tags) ? tags.map(String).flatMap(prefixes) : [])
    for (const tag of own) add(`tags/${tag}`)
    if (own.size > 0) add("tags/index")
  }
  return counts
}

const card =
  (opts: OgCardOptions, counts: () => Map<string, number>): SocialImageOptions["imageStructure"] =>
  ({ cfg, title: pageTitle, fileData }) => {
    const c = (cfg.theme as unknown as { colors: Record<string, Colors> }).colors.lightMode!
    const slug = fileData.slug ?? ""
    const home = slug === "index"
    const kind = listingKind(fileData as PageData)
    // tags/index는 태그가 아니라 색인이라 `#`을 붙이지 않는다.
    const tagName = kind === "tag" && slug !== "tags/index" ? `#${slug.slice("tags/".length)}` : undefined
    const title = home && opts.homeTitle ? opts.homeTitle : (tagName ?? pageTitle)
    const subtitle = home
      ? opts.homeDescription
      : kind
        ? plural(counts().get(slug) ?? 0, "note")
        : undefined
    const topicName = TOPIC_NAMES[slug.split("/")[0] ?? ""]
    // 최상위 폴더는 제목과 토픽이 같아 띠에서 뺀다.
    const topic = topicName === title ? undefined : topicName
    const note = isRealNote(slug)
    const created = note ? getNoteDates(fileData as never).created : undefined
    const series = seriesOf(fileData as SeriesFile)
    const episode = seriesLabel(fileData as SeriesFile)
    const stamp = { fontFamily: "Anton", letterSpacing: "0.06em", textTransform: "uppercase" } as const

    return (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          backgroundColor: c.light,
          padding: "56px 72px 48px",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: `8px solid ${c.secondary}`,
            borderBottom: `1.5px solid ${c.secondary}`,
            padding: "16px 0 14px",
            fontSize: 30,
            ...stamp,
          }}
        >
          <span style={{ color: c.dark }}>{cfg.pageTitle}</span>
          {topic && <span style={{ color: c.secondary }}>{topic}</span>}
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            flexGrow: 1,
            gap: 20,
          }}
        >
          <div
            style={{
              display: "block",
              fontFamily: "Hahmlet",
              fontWeight: 900,
              fontSize: titleSize(title),
              lineHeight: 1.22,
              letterSpacing: "-0.02em",
              color: c.dark,
              lineClamp: 3,
            }}
          >
            {title}
          </div>
          {subtitle && (
            <div style={{ display: "flex", fontFamily: "Hahmlet", fontWeight: 700, fontSize: 32, color: c.darkgray }}>
              {subtitle}
            </div>
          )}
          {series && (
            <div style={{ display: "flex", fontFamily: "Hahmlet", fontWeight: 700, fontSize: 30, color: c.darkgray }}>
              {`${opts.seriesTitles[series] ?? series}${episode ? ` · ${episode}` : ""}`}
            </div>
          )}
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            borderTop: `1px solid ${c.lightgray}`,
            paddingTop: 18,
            fontSize: 26,
            color: c.gray,
            ...stamp,
          }}
        >
          <span>{created ? formatYmd(created).replace(/-/g, ".") : ""}</span>
          <span>{cfg.baseUrl}</span>
        </div>
      </div>
    )
  }

/**
 * 업스트림 og-image를 감싸 카드 모양만 바꾼다(이름 `CustomOgImages`가 그대로라 코어 Head가 og:image를 이 플러그인에서 찾는다).
 * 주의: 업스트림 `og-image`는 꺼 둘 것. 본문 서체 자리에 Anton을 실어 라벨을 도장으로 그린다 — 한글은 Hahmlet으로 폴백한다.
 */
export const OgCard: QuartzEmitterPlugin<Partial<OgCardOptions>> = (userOpts) => {
  const opts: OgCardOptions = { seriesTitles: {}, ...userOpts }
  let counts = new Map<string, number>()
  const inner = CustomOgImages({ imageStructure: card(opts, () => counts) })
  const count = (content: Parameters<typeof inner.emit>[1]) => {
    counts = listingCounts(content.map(([, vfile]) => vfile.data as PageData))
  }
  const withAnton = (ctx: BuildCtx): BuildCtx => {
    const theme = ctx.cfg.configuration.theme as unknown as { typography: Record<string, unknown> }
    return {
      ...ctx,
      cfg: {
        ...ctx.cfg,
        configuration: {
          ...ctx.cfg.configuration,
          theme: {
            ...theme,
            typography: {
              ...theme.typography,
              header: { name: "Hahmlet", weights: [700, 900] },
              body: { name: "Anton", weights: [400] },
            },
          },
        },
      },
    } as BuildCtx
  }
  return {
    ...inner,
    emit: (ctx, content, resources) => {
      count(content)
      return inner.emit(withAnton(ctx), content, resources)
    },
    partialEmit: inner.partialEmit
      ? (ctx, content, resources, events) => {
          count(content)
          return inner.partialEmit!(withAnton(ctx), content, resources, events)
        }
      : undefined,
    // 주의: 업스트림 head는 filePath 없는 가상 페이지를 기본 이미지로 돌린다(카드는 이미 생성됨) — 목록 페이지만 채워서 넘긴다.
    externalResources: (ctx) => {
      const resources = inner.externalResources?.(ctx)
      return {
        ...resources,
        additionalHead: resources?.additionalHead?.map((head) =>
          typeof head === "function"
            ? (page: Parameters<typeof head>[0]) => {
                const data = page as unknown as PageData
                return head(listingKind(data) ? ({ ...data, filePath: data.slug } as never) : page)
              }
            : head,
        ),
      }
    },
  }
}
