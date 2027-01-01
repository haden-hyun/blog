import { QuartzEmitterPlugin } from '@quartz-community/types';

interface OgCardOptions {
    seriesTitles: Record<string, string>;
    /** 홈 카드 — 로고가 띠와 제목에 두 번 나오지 않게 히어로 제목·소개를 쓴다 */
    homeTitle?: string;
    homeDescription?: string;
}
/**
 * 업스트림 og-image를 감싸 카드 모양만 바꾼다(이름 `CustomOgImages`가 그대로라 코어 Head가 og:image를 이 플러그인에서 찾는다).
 * 주의: 업스트림 `og-image`는 꺼 둘 것. 본문 서체 자리에 Anton을 실어 라벨을 도장으로 그린다 — 한글은 Hahmlet으로 폴백한다.
 */
declare const OgCard: QuartzEmitterPlugin<Partial<OgCardOptions>>;

export { OgCard, type OgCardOptions };
