import type { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "@quartz-community/types"
import { isRealNote } from "../../../_shared/notes"
import style from "./styles/noteContents.scss"
// @ts-expect-error - Inline script loaded as text by esbuild plugin
import script from "./scripts/noteContents.inline.ts"

interface TocEntry {
  depth: number
  text: string
  slug: string
}

// 접힌 목차 — 1200px 이하에서 본문 앞에 `Contents (N)` 한 줄(<details>)로 낸다. 우측 TOC와 같은 데이터(fileData.toc)·같은 조건이다.
// 오른쪽 끝 칩 둘은 topic-graph의 확대 창·⌘G 전역 그래프를 부른다(스크립트가 그래프 패널이 없으면 걷는다).
const NoteContents: QuartzComponent = ({ fileData }: QuartzComponentProps) => {
  const toc = fileData.toc as TocEntry[] | undefined
  if (!isRealNote(fileData.slug) || !toc || toc.length === 0) return <></>

  return (
    <div class="note-contents">
      <details>
        <summary>
          Contents <span class="note-contents-count">({toc.length})</span>
        </summary>
        <ol>
          {toc.map((entry) => (
            <li class={`depth-${entry.depth}`}>
              <a href={`#${entry.slug}`}>{entry.text}</a>
            </li>
          ))}
        </ol>
      </details>
      <span class="note-contents-graph">
        <button type="button" class="topic-graph-btn" data-proxy=".topic-graph-expand" aria-label="Expand graph" aria-haspopup="dialog" title="확대 보기">
          <svg viewBox="0 0 12 12" aria-hidden="true">
            <path d="M7.5 1.5h3v3M4.5 10.5h-3v-3M10.5 1.5 7 5M1.5 10.5 5 7" />
          </svg>
        </button>
        <button type="button" class="global-graph-icon topic-graph-btn" aria-label="Global Graph" title="Global graph (⌘G)">
          ⌘G
        </button>
      </span>
    </div>
  )
}

NoteContents.css = style
NoteContents.afterDOMLoaded = script

export default (() => NoteContents) satisfies QuartzComponentConstructor
