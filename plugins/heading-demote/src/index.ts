import type { QuartzTransformerPlugin } from "@quartz-community/types"

// 본문에 h1이 있는 노트만 헤딩 태그를 한 단 내린다(h1→h2 … h5→h6). 제목(.article-title)은 컴포넌트가 따로 그린다.
// - TOC는 마크다운 단계에서 이미 계산돼 영향이 없고, 앵커 id는 그대로다. rehype 단계라 order는 상관없다.
// - h1이 없는 노트는 건너뛰면 단계가 비므로 그대로 둔다.
interface HastNode {
  type: string
  tagName?: string
  children?: HastNode[]
}

const LEVELS = ["h1", "h2", "h3", "h4", "h5", "h6"]

function headings(node: HastNode, out: HastNode[] = []): HastNode[] {
  if (node.type === "element" && node.tagName && LEVELS.includes(node.tagName)) out.push(node)
  for (const child of node.children ?? []) headings(child, out)
  return out
}

const HeadingDemote: QuartzTransformerPlugin<Record<string, never>> = () => ({
  name: "HeadingDemote",
  htmlPlugins() {
    return [
      () => (tree: HastNode) => {
        const found = headings(tree)
        if (!found.some((h) => h.tagName === "h1")) return
        for (const h of found) {
          const next = LEVELS.indexOf(h.tagName!) + 1
          if (next < LEVELS.length) h.tagName = LEVELS[next]
        }
      },
    ]
  },
})

export default HeadingDemote
