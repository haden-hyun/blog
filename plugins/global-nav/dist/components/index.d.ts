import { QuartzComponent } from '@quartz-community/types';

interface GlobalNavOptions {
    /** false면 About 탭을 숨긴다. */
    aboutReady: boolean;
}
declare const _default: (opts?: Partial<GlobalNavOptions>) => QuartzComponent;

export { _default as GlobalNav };
