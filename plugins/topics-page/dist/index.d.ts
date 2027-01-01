import { QuartzPageTypePlugin } from '@quartz-community/types';

interface TopicsContentOptions {
    /** 시리즈 키 → 표시명. quartz.config.yaml의 `&seriesTitles` 앵커를 받는다. */
    seriesTitles: Record<string, string>;
    /** 시리즈 키 → 소개 한 줄. 값이 없는 시리즈는 소개 칸을 그리지 않는다. */
    seriesIntros: Record<string, string>;
}

declare const TopicsPage: QuartzPageTypePlugin<Partial<TopicsContentOptions>>;

export { TopicsPage };
