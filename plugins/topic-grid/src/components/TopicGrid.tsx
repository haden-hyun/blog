// 홈 Index — 머리(규모) · 토픽 이름 · 점선 · 노트 수(노트 수 내림차순) · 시리즈 4줄(새 편이 나온 순, 링크는 첫 편).
// - 토픽별 색·이모지 없음, 식별은 라벨 타이포가 한다(DESIGN-SYSTEM)
import type {
  QuartzComponent,
  QuartzComponentConstructor,
  QuartzComponentProps,
  QuartzPluginData,
} from "@quartz-community/types"
import { getNoteDates } from "../../../_shared/noteMeta"
import { isListedNote } from "../../../_shared/notes"
import { resolveRelative } from "../../../_shared/path"
import { getSeriesEntries, seriesOf } from "../../../_shared/series"
import style from "./styles/topicGrid.scss"
import { buildTopicIndex, folderNameResolver } from "../../../_shared/topicIndex"

export interface TopicGridOptions {
  /** true면 섹션 라벨 표시 */
  showHeader: boolean
  /** 시리즈 키 → 표시명. quartz.config.yaml의 `&seriesTitles` 앵커를 받는다. */
  seriesTitles: Record<string, string>
  /** 색인에 올릴 시리즈 줄 수. */
  seriesLimit: number
}

const defaultOptions: TopicGridOptions = {
  showHeader: true,
  seriesTitles: {},
  seriesLimit: 4,
}

type FileData = QuartzPluginData & Record<string, unknown>

export default ((userOpts?: Partial<TopicGridOptions>) => {
  const opts: TopicGridOptions = { ...defaultOptions, ...userOpts }

  const TopicGrid: QuartzComponent = ({
    ctx,
    fileData,
    allFiles,
    displayClass,
  }: QuartzComponentProps) => {
    if (fileData.slug !== "index") return <></>

    const files = allFiles as FileData[]
    const topics = buildTopicIndex(files, folderNameResolver((ctx as { trie?: unknown } | undefined)?.trie))
    const noteCount = topics.reduce((sum, t) => sum + t.count, 0)

    // 시리즈: 편들 중 가장 늦은 작성일 순. 링크는 첫 편(서문이 있으면 서문).
    const listed = files.filter((f) => isListedNote(f))
    const latest = (entries: { file: FileData }[]) =>
      Math.max(...entries.map((e) => getNoteDates(e.file).created?.getTime() ?? 0))
    const series = [...new Set(listed.map(seriesOf).filter(Boolean))]
      .map((key) => ({ key, entries: getSeriesEntries(key, listed) }))
      .filter((s) => s.entries.length > 0)
      .sort((a, b) => latest(b.entries) - latest(a.entries))
      .slice(0, opts.seriesLimit)

    return (
      <section
        class={`${displayClass ?? ""} topic-grid-section`}
        aria-labelledby={opts.showHeader ? "topic-grid-h" : undefined}
      >
        {opts.showHeader && (
          <h2 id="topic-grid-h" class="topic-grid-label">
            Index
            <span class="topic-grid-sub">
              {noteCount} notes · {topics.length} topics
            </span>
          </h2>
        )}
        <ul class="topic-index">
          {topics.map((t) => (
            <li>
              <a class="topic-entry" href={resolveRelative(fileData.slug!, t.key)}>
                <span class="topic-entry-name">{t.label}</span>
                <span class="topic-entry-leader" aria-hidden="true" />
                <span class="topic-entry-count">{t.count}</span>
              </a>
            </li>
          ))}
        </ul>
        {series.length > 0 && (
          <>
            <p class="topic-series-label">Series</p>
            <ul class="topic-index topic-series">
              {series.map((s) => (
                <li>
                  <a class="topic-entry" href={resolveRelative(fileData.slug!, s.entries[0]!.file.slug as string)}>
                    <span class="topic-entry-name">{opts.seriesTitles[s.key] ?? s.key}</span>
                    <span class="topic-entry-leader" aria-hidden="true" />
                    <span class="topic-entry-count">{s.entries.length}편</span>
                  </a>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>
    )
  }

  TopicGrid.css = style
  return TopicGrid
}) satisfies QuartzComponentConstructor<Partial<TopicGridOptions>>
