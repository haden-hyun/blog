import type { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "@quartz-community/types"

// 로고 — 제목 요소(h2)가 아니라 div. 주의: 404는 어느 깊이에서나 같은 HTML이라 상대 링크가 다시 404로 간다.
function rootOf(slug: string): string {
  if (slug === "404") return "/"
  const depth = slug.split("/").length - 1
  return depth === 0 ? "." : Array(depth).fill("..").join("/")
}

const SiteTitle: QuartzComponent = ({ fileData, cfg, displayClass }: QuartzComponentProps) => {
  const title = cfg?.pageTitle ?? ""
  return (
    <div class={[displayClass, "page-title"].filter(Boolean).join(" ")}>
      <a href={rootOf(String(fileData.slug ?? "index"))}>{title}</a>
    </div>
  )
}

SiteTitle.css = `
.page-title {
  margin: 0;
  font-family: var(--titleFont);
}
`

export default (() => SiteTitle) satisfies QuartzComponentConstructor
