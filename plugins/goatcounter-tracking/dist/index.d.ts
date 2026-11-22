import { QuartzTransformerPlugin } from '@quartz-community/types';

interface GoatcounterTrackingOptions {
    /** GoatCounter site subdomain, e.g. "haejunhyun" for haejunhyun.goatcounter.com */
    site: string;
    /** URL of the GoatCounter counter script */
    scriptSrc: string;
    /** `<head>`에 넣을 `<meta name content>` 목록(검색엔진 소유 확인용) */
    headMeta: {
        name: string;
        content: string;
    }[];
}
declare const GoatcounterTracking: QuartzTransformerPlugin<Partial<GoatcounterTrackingOptions>>;

export { type GoatcounterTrackingOptions, GoatcounterTracking as default };
