import { QuartzComponent } from '@quartz-community/types';

interface TopicGridOptions {
    /** true면 섹션 라벨 표시 */
    showHeader: boolean;
    /** 시리즈 키 → 표시명. quartz.config.yaml의 `&seriesTitles` 앵커를 받는다. */
    seriesTitles: Record<string, string>;
    /** 색인에 올릴 시리즈 줄 수. */
    seriesLimit: number;
}
declare const _default: (userOpts?: Partial<TopicGridOptions>) => QuartzComponent;

export { _default as TopicGrid, type TopicGridOptions };
