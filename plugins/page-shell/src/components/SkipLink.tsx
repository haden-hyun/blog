import type { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "@quartz-community/types"
import style from "./styles/skipLink.scss"
// @ts-expect-error - Inline script loaded as text by esbuild plugin
import script from "./scripts/skipLink.inline.ts"

// 본문 건너뛰기 — 첫 Tab에 나타나 `main`으로 보낸다.
const SkipLink: QuartzComponent = (_props: QuartzComponentProps) => (
  <a class="skip-link" href="#main">
    Skip to content
  </a>
)

SkipLink.css = style
SkipLink.afterDOMLoaded = script

export default (() => SkipLink) satisfies QuartzComponentConstructor
