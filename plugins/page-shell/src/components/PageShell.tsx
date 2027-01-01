import type { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "@quartz-community/types"
import type { ComponentChildren } from "preact"
import SkipLinkConstructor from "./SkipLink"
import SiteTitleConstructor from "./SiteTitle"

const SkipLink = SkipLinkConstructor()
const SiteTitle = SiteTitleConstructor()

// 상단 바 맨 앞 — 본문 건너뛰기 링크 다음에 로고. 한 컴포넌트라야 링크가 Tab 순서 맨 처음에 온다.
const PageShell: QuartzComponent = (props: QuartzComponentProps) => (
  <>
    {SkipLink(props) as ComponentChildren}
    {SiteTitle(props) as ComponentChildren}
  </>
)

PageShell.css = `${SkipLink.css ?? ""}\n${SiteTitle.css ?? ""}`
PageShell.afterDOMLoaded = SkipLink.afterDOMLoaded

export default (() => PageShell) satisfies QuartzComponentConstructor
