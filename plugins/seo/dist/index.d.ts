import { QuartzEmitterPlugin, QuartzPageTypePlugin, QuartzTransformerPlugin } from '@quartz-community/types';

interface SeoOptions {
    lang: string;
    /** JSON-LD author·publisher */
    author: string;
    sameAs: {
        label: string;
        href: string;
    }[];
    seriesTitles: Record<string, string>;
    /** robots.txt `User-agent: *`의 Content-Signal */
    signals: Record<string, "yes" | "no">;
    /** 학습 전용 토큰 — 전부 차단 */
    blockedBots: string[];
    /** 색인을 막는 배포 호스트(`_headers`) */
    noindexHosts: string[];
    /** 비어 있으면 /source-policy에 License 절을 그리지 않는다. */
    license: string;
    /** 글 라이선스 URL — /source-policy 링크·JSON-LD `license` */
    licenseUrl: string;
    issuesUrl: string;
    /** /source-policy 개정일(YYYY-MM-DD) — sitemap lastmod */
    policyUpdated: string;
    llmsNotes: number;
    /** IndexNow 소유 확인 키 — `/<키>.txt`로 낸다(공개값) */
    indexNowKey: string;
}

/**
 * robots.txt·llms.txt·_headers·_redirects를 내고 og:url을 바로잡는다. 주의: partialEmit(serve)에선 바뀐 별칭만 와서 _redirects가 불완전하다 — 배포본은 전체 build로.
 * 별칭 리다이렉트는 업스트림 생성 로직을 감싼다 — 주의: 그래서 `alias-redirects` 플러그인은 꺼 둬야 한다.
 */
declare const SeoEmitter: QuartzEmitterPlugin<Partial<SeoOptions>>;

/**
 * /source-policy 가상 페이지 + 모든 페이지의 렌더 직전 보정(lang·description·JSON-LD·lastmod).
 * 주의: 여기서 고친 fileData를 뒤따르는 ContentIndex(sitemap)가 읽는다.
 */
declare const SeoPage: QuartzPageTypePlugin<Partial<SeoOptions>>;

/** head 태그. JSON-LD는 pageType의 treeTransform이 `fileData.jsonLd`에 담아 둔다. */
declare const SeoTransformer: QuartzTransformerPlugin<Partial<SeoOptions>>;

export { SeoEmitter, SeoPage, SeoTransformer };
