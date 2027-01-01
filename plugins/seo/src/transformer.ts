import { h, Fragment } from "preact"
import type { QuartzTransformerPlugin } from "@quartz-community/types"
import { canonicalUrl, type SeoOptions } from "./meta"

/** head 태그. JSON-LD는 pageType의 treeTransform이 `fileData.jsonLd`에 담아 둔다. */
export const SeoTransformer: QuartzTransformerPlugin<Partial<SeoOptions>> = () => ({
  name: "SeoHead",
  markdownPlugins: () => [],
  externalResources(ctx) {
    const { baseUrl = "", pageTitle = "" } = ctx.cfg.configuration as {
      baseUrl?: string
      pageTitle?: string
    }
    const head = (data: Record<string, unknown>) => {
      const slug = data.slug as string
      const missing = slug === "404"
      // `<`를 이스케이프해 본문 문자열이 </script>로 태그를 닫지 못하게 한다.
      const jsonLd = data.jsonLd ? JSON.stringify(data.jsonLd).replace(/</g, "\\u003c") : undefined
      return h(
        Fragment,
        null,
        missing
          ? h("meta", { name: "robots", content: "noindex" })
          : h("link", { rel: "canonical", href: canonicalUrl(baseUrl, slug) }),
        h("link", {
          rel: "alternate",
          type: "application/rss+xml",
          title: pageTitle,
          href: "/index.xml",
        }),
        jsonLd &&
          h("script", {
            type: "application/ld+json",
            dangerouslySetInnerHTML: { __html: jsonLd },
          }),
      )
    }
    return { additionalHead: [head] } as never
  },
})
