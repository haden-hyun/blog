import { QuartzComponent } from '@quartz-community/types';

/**
 * 콜로폰 푸터 — 위 줄: 레이블 이름(도장) + 소셜 링크·RSS, 아래 줄: 저작권 + 제작. 외부 링크만 ↗.
 * 주의: 404 HTML은 깊이와 무관해 상대 주소가 404로 간다 — 슬러그 `404`면 `/`로 시작하는 주소를 낸다.
 */
interface FooterLink {
    label: string;
    href: string;
}
interface FooterOptions {
    /** 외부 링크(↗) */
    links: FooterLink[];
    /** 정책 페이지 슬러그(내부 링크 `Policy`) */
    policyHref?: string;
    /** 아래 줄 왼쪽: 저작권 — `{years}`는 `since`–빌드 연도로 바뀐다 */
    copyright?: string;
    since?: number;
    /** 저작권 뒤 라이선스 링크 */
    license?: FooterLink;
    /** 아래 줄 오른쪽: 제작 정보 */
    built?: string;
}
declare const _default: (opts?: Partial<FooterOptions>) => QuartzComponent;

export { type FooterOptions as F, _default as Footer };
