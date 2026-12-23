import { QuartzEmitterPlugin } from '@quartz-community/types';

interface NoteRssOptions {
    /** 피드에 담을 최근 노트 수 */
    limit: number;
    /** 출력 슬러그(`index` → `/index.xml`) */
    slug: string;
}
declare const NoteRss: QuartzEmitterPlugin<Partial<NoteRssOptions>>;

export { type NoteRssOptions, NoteRss as default };
