import { QuartzComponent } from '@quartz-community/types';

type Link = {
    label: string;
    href: string;
};
interface HomeHeroOptions {
    headline: string;
    author: string;
    description: string;
    links: Link[];
    /** About 노트 주소(현재 노트 기준 상대 슬러그). */
    aboutHref: string;
    /** false면 About 링크를 만들되 숨긴다(원고가 생기면 true). */
    aboutReady: boolean;
}
declare const _default: (userOpts?: Partial<HomeHeroOptions>) => QuartzComponent;

export { _default as HomeHero, type HomeHeroOptions };
