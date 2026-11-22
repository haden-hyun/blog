import { QuartzComponent } from '@quartz-community/types';

interface NoteSpecsOptions {
    labels: {
        published: string;
        updated: string;
        runtime: string;
    };
}
/**
 * 제목 아래 메타 한 줄 — 발행·개정일 · 읽는 시간 · 조회수 · 개념 태그(폴더 미러 태그 제외).
 * Published = created, Updated = posted(다를 때만). 주의: modified는 사소한 수정에도 바뀌어 쓰지 않는다. 구분자 `·`는 CSS가 단다.
 */
declare const _default: (userOpts?: Partial<NoteSpecsOptions>) => QuartzComponent;

export { _default as NoteSpecs };
