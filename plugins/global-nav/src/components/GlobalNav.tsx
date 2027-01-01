import type {
  QuartzComponent,
  QuartzComponentConstructor,
  QuartzComponentProps,
} from "@quartz-community/types"
import { resolveRelative, simplifySlug } from "../../../_shared/path"
import style from "./styles/globalNav.scss"

/**
 * 글로벌 내비 — topbar의 `Home | Topics | Archive` 탭(전 페이지, `condition` 없음).
 * - 현재 페이지는 `aria-current="page"`, 노트·폴더·태그 페이지는 소속 갈래 Topics를 조상(`aria-current="true"`)으로 켠다
 * - 탭은 NAV_ITEMS에 항목만 넣으면 는다
 * 주의: `position: "header"`는 YAML 스키마·config-loader에 없는 슬롯이라 에러 없이 버려진다.
 */

interface NavItem {
  label: string
  slug: string
}

const NAV_ITEMS: NavItem[] = [
  { label: "Home", slug: "index" },
  { label: "Topics", slug: "topics" },
  { label: "Archive", slug: "archive" },
  // About 원고 전에는 aboutReady: false로 탭을 내지 않는다.
  { label: "About", slug: "about" },
]

export interface GlobalNavOptions {
  /** false면 About 탭을 숨긴다. */
  aboutReady: boolean
}

/** 현재 페이지가 아니라 그 아래에 있는 탭 — 노트·폴더·태그 페이지는 모두 Topics 갈래다. */
function ancestorSlug(slug: string): string | undefined {
  if (["index", "404", "topics", "archive", "about", "source-policy"].includes(slug))
    return undefined
  return "topics"
}

// 로고는 업스트림 page-title이라 마크업을 못 바꾼다 — 404에서만 href를 `/`로 고친다.
const NOT_FOUND_LOGO = `document.addEventListener("nav",()=>{if(document.body.dataset.slug!=="404")return;document.querySelector(".page-title a")?.setAttribute("href","/")})`

// 404 HTML은 경로 깊이와 무관하게 같은 파일이라 상대 주소가 404로 간다 — 루트 절대 주소를 낸다.
function hrefTo(currentSlug: string, target: string): string {
  return currentSlug === "404"
    ? "/" + simplifySlug(target).replace(/^\/$/, "")
    : resolveRelative(currentSlug, target)
}

export default ((opts?: Partial<GlobalNavOptions>) => {
  const aboutReady = opts?.aboutReady ?? false
  const GlobalNav: QuartzComponent = ({ fileData, displayClass }: QuartzComponentProps) => {
    const currentSlug = (fileData.slug as string) || "index"
    const ancestor = ancestorSlug(currentSlug)

    return (
      <nav class={`${displayClass ?? ""} global-nav`}>
        {NAV_ITEMS.filter((item) => item.slug !== "about" || aboutReady).map((item) => {
          const current = currentSlug === item.slug
          const isAncestor = !current && ancestor === item.slug
          return (
            <a
              class={`global-nav-link${current ? " active" : ""}${isAncestor ? " is-ancestor" : ""}`}
              href={hrefTo(currentSlug, item.slug)}
              aria-current={current ? "page" : isAncestor ? "true" : undefined}
            >
              {item.label}
            </a>
          )
        })}
      </nav>
    )
  }

  GlobalNav.css = style
  GlobalNav.afterDOMLoaded = NOT_FOUND_LOGO
  return GlobalNav
}) satisfies QuartzComponentConstructor
