import { simplifySlug } from "../../_shared/path"

export interface SeoOptions {
  lang: string
  /** JSON-LD author·publisher */
  author: string
  sameAs: { label: string; href: string }[]
  seriesTitles: Record<string, string>
  /** robots.txt `User-agent: *`의 Content-Signal */
  signals: Record<string, "yes" | "no">
  /** 학습 전용 토큰 — 전부 차단 */
  blockedBots: string[]
  /** 색인을 막는 배포 호스트(`_headers`) */
  noindexHosts: string[]
  /** 비어 있으면 /source-policy에 License 절을 그리지 않는다. */
  license: string
  /** 글 라이선스 URL — /source-policy 링크·JSON-LD `license` */
  licenseUrl: string
  issuesUrl: string
  /** /source-policy 개정일(YYYY-MM-DD) — sitemap lastmod */
  policyUpdated: string
  llmsNotes: number
  /** IndexNow 소유 확인 키 — `/<키>.txt`로 낸다(공개값) */
  indexNowKey: string
}

const defaults: SeoOptions = {
  lang: "ko",
  author: "",
  sameAs: [],
  seriesTitles: {},
  signals: { search: "yes", "ai-input": "yes", "ai-train": "no" },
  blockedBots: [],
  noindexHosts: [],
  license: "",
  licenseUrl: "",
  issuesUrl: "",
  policyUpdated: "",
  llmsNotes: 30,
  indexNowKey: "",
}

export const resolveOptions = (opts?: Partial<SeoOptions>): SeoOptions => ({ ...defaults, ...opts })

export const POLICY_SLUG = "source-policy"

/** 정식 URL — sitemap(content-index)과 같은 규칙. */
export function canonicalUrl(base: string, slug: string): string {
  const simple = simplifySlug(slug)
  return `https://${base}/${simple === "/" ? "" : encodeURI(simple)}`
}
