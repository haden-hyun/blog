import { QuartzComponent } from '@quartz-community/types';

interface RelatedNotesOptions {
    /** 폴더 표시명. quartz.config.yaml의 `&folderTitles` 앵커를 받는다. */
    folderTitles: Record<string, string>;
    /** 뽑는 최대 행 수. */
    limit: number;
}
/**
 * 글 끝 이어 읽기 `More in <폴더>` — 같은 폴더의 가까운 작성일 글부터 3행(규칙: pickMoreIn).
 * 같은 시리즈·Backlinks에 나온 글은 뺀다. 후보가 없으면 그리지 않는다.
 */
declare const _default: (userOpts?: Partial<RelatedNotesOptions>) => QuartzComponent;

export { _default as RelatedNotes };
