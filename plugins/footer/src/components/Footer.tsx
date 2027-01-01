import type {
  QuartzComponent,
  QuartzComponentConstructor,
  QuartzComponentProps,
} from "@quartz-community/types"
import { resolveRelative } from "../../../_shared/path"
import style from "./styles/footer.scss"

/**
 * 콜로폰 푸터 — 위 줄: 레이블 이름(도장) + 소셜 링크·RSS, 아래 줄: 저작권 + 제작. 외부 링크만 ↗.
 * 주의: 404 HTML은 깊이와 무관해 상대 주소가 404로 간다 — 슬러그 `404`면 `/`로 시작하는 주소를 낸다.
 */

export interface FooterLink {
  label: string
  href: string
}

export interface FooterOptions {
  /** 외부 링크(↗) */
  links: FooterLink[]
  /** 정책 페이지 슬러그(내부 링크 `Policy`) */
  policyHref?: string
  /** 아래 줄 왼쪽: 저작권 — `{years}`는 `since`–빌드 연도로 바뀐다 */
  copyright?: string
  since?: number
  /** 저작권 뒤 라이선스 링크 */
  license?: FooterLink
  /** 아래 줄 오른쪽: 제작 정보 */
  built?: string
}

export default ((opts?: Partial<FooterOptions>) => {
  const links = opts?.links ?? []
  const year = new Date().getFullYear()
  const years = !opts?.since || opts.since >= year ? `${year}` : `${opts.since}–${year}`
  const copyright = opts?.copyright?.replace("{years}", years)

  const Footer: QuartzComponent = ({ cfg, fileData, displayClass }: QuartzComponentProps) => {
    const slug = (fileData.slug as string) ?? "index"
    const abs = slug === "404"
    const home = abs ? "/" : resolveRelative(slug, "index")
    const rss = abs ? "/index.xml" : resolveRelative(slug, "index.xml")
    const policy =
      opts?.policyHref && (abs ? `/${opts.policyHref}` : resolveRelative(slug, opts.policyHref))
    const brand = (cfg as { pageTitle?: string }).pageTitle ?? ""

    return (
      <footer class={`${displayClass ?? ""} site-footer`}>
        <div class="sf-top">
          <a class="sf-brand" href={home}>
            {brand}
          </a>
          <ul class="sf-links">
            {links.map((l) => (
              <li>
                <a class="sf-ext" href={l.href} rel="noopener">
                  {l.label}
                </a>
              </li>
            ))}
            {policy && (
              <li>
                <a href={policy}>Policy</a>
              </li>
            )}
            <li>
              <a href={rss}>RSS</a>
            </li>
          </ul>
        </div>
        {(copyright || opts?.built) && (
          <div class="sf-bottom">
            {copyright && (
              <span>
                {copyright}
                {opts?.license && (
                  <>
                    {" · "}
                    <a class="sf-license" href={opts.license.href} rel="license noopener">
                      {opts.license.label}
                    </a>
                  </>
                )}
              </span>
            )}
            {opts?.built && <span>{opts.built}</span>}
          </div>
        )}
      </footer>
    )
  }

  Footer.css = style
  return Footer
}) satisfies QuartzComponentConstructor<Partial<FooterOptions>>
