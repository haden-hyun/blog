import { CustomOgImages } from '@quartz-community/og-image';

// src/index.tsx

// ../_shared/noteMeta.ts
function toDate(value) {
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? void 0 : value;
  if (typeof value !== "string" && typeof value !== "number") return void 0;
  const d2 = new Date(value);
  return Number.isNaN(d2.getTime()) ? void 0 : d2;
}
function formatYmd(date) {
  return date.toLocaleDateString("sv-SE", { timeZone: "Asia/Seoul" });
}
function getNoteDates(file) {
  const created = file.dates?.created ?? file.dates?.published;
  const differs = (d2, ...others) => d2 && !others.some((o2) => o2 && formatYmd(o2) === formatYmd(d2)) ? d2 : void 0;
  const revised = differs(toDate(file.frontmatter?.posted), created);
  const updated = differs(file.dates?.modified, created, revised);
  return { created, revised, updated };
}

// ../_shared/topics.ts
var TOPICS = [
  { key: "computer-science", label: "Computer Science" },
  { key: "data-engineering", label: "Data Engineering" },
  { key: "data-science", label: "Data Science" },
  { key: "gis", label: "GIS" },
  { key: "programming", label: "Programming" },
  { key: "finance-property", label: "Finance & Property" },
  { key: "tools", label: "Tools" }
];
var TOPIC_NAMES = Object.fromEntries(TOPICS.map((t2) => [t2.key, t2.label]));

// ../_shared/notes.ts
function isRealNote(slug) {
  if (!slug) return false;
  if (slug.startsWith("tags/")) return false;
  if (slug === "index" || slug.endsWith("/index")) return false;
  if (slug === "404") return false;
  if (slug === "topics" || slug === "archive" || slug === "source-policy") return false;
  return true;
}
function isListedNote(file) {
  return isRealNote(file.slug) && file.unlisted !== true && file.frontmatter?.unlisted !== true;
}
var plural = (n2, word) => `${n2} ${word}${n2 === 1 ? "" : "s"}`;

// ../_shared/series.ts
function seriesOf(file) {
  const raw = file.frontmatter?.series;
  return raw == null ? "" : String(raw).trim();
}
function seriesIndexOf(file) {
  const raw = file.frontmatter?.series_index;
  if (typeof raw === "number") return Number.isFinite(raw) ? raw : void 0;
  if (typeof raw === "string" && raw.trim() !== "") {
    const index = Number(raw);
    return Number.isFinite(index) ? index : void 0;
  }
  return void 0;
}
function episodeLabel(index) {
  return index === 0 ? "\uC11C\uBB38" : `${index}\uD3B8`;
}
function seriesLabel(file) {
  const index = seriesIndexOf(file);
  return seriesOf(file) && index !== void 0 ? episodeLabel(index) : void 0;
}
var l;
l = { __e: function(n2, l2, u3, t2) {
  for (var i2, r2, o2; l2 = l2.__; ) if ((i2 = l2.__c) && !i2.__) try {
    if ((r2 = i2.constructor) && null != r2.getDerivedStateFromError && (i2.setState(r2.getDerivedStateFromError(n2)), o2 = i2.__d), null != i2.componentDidCatch && (i2.componentDidCatch(n2, t2 || {}), o2 = i2.__d), o2) return i2.__E = i2;
  } catch (l3) {
    n2 = l3;
  }
  throw n2;
} }, "function" == typeof Promise ? Promise.prototype.then.bind(Promise.resolve()) : setTimeout, Math.random().toString(8);

// node_modules/preact/jsx-runtime/dist/jsxRuntime.mjs
var f2 = 0;
function u2(e2, t2, n2, o2, i2, u3) {
  t2 || (t2 = {});
  var a2, c2, p2 = t2;
  if ("ref" in p2) for (c2 in p2 = {}, t2) "ref" == c2 ? a2 = t2[c2] : p2[c2] = t2[c2];
  var l2 = { type: e2, props: p2, key: n2, ref: a2, __k: null, __: null, __b: 0, __e: null, __c: null, constructor: void 0, __v: --f2, __i: -1, __u: 0, __source: i2, __self: u3 };
  if ("function" == typeof e2 && (a2 = e2.defaultProps)) for (c2 in a2) void 0 === p2[c2] && (p2[c2] = a2[c2]);
  return l.vnode && l.vnode(l2), l2;
}

// src/index.tsx
var titleSize = (title) => title.length <= 14 ? 84 : title.length <= 28 ? 70 : 58;
function listingKind(page) {
  const slug = page.slug ?? "";
  if (page.filePath !== void 0) return void 0;
  if (slug.startsWith("tags/")) return "tag";
  return slug.endsWith("/index") ? "folder" : void 0;
}
function listingCounts(pages) {
  const counts = /* @__PURE__ */ new Map();
  const add = (key) => counts.set(key, (counts.get(key) ?? 0) + 1);
  const prefixes = (path) => path.split("/").map((_2, i2, parts) => parts.slice(0, i2 + 1).join("/"));
  for (const page of pages) {
    if (!isListedNote(page)) continue;
    for (const folder of prefixes(page.slug).slice(0, -1)) add(`${folder}/index`);
    const tags = page.frontmatter?.tags;
    const own = new Set(Array.isArray(tags) ? tags.map(String).flatMap(prefixes) : []);
    for (const tag of own) add(`tags/${tag}`);
    if (own.size > 0) add("tags/index");
  }
  return counts;
}
var card = (opts, counts) => ({ cfg, title: pageTitle, fileData }) => {
  const c2 = cfg.theme.colors.lightMode;
  const slug = fileData.slug ?? "";
  const home = slug === "index";
  const kind = listingKind(fileData);
  const tagName = kind === "tag" && slug !== "tags/index" ? `#${slug.slice("tags/".length)}` : void 0;
  const title = home && opts.homeTitle ? opts.homeTitle : tagName ?? pageTitle;
  const subtitle = home ? opts.homeDescription : kind ? plural(counts().get(slug) ?? 0, "note") : void 0;
  const topicName = TOPIC_NAMES[slug.split("/")[0] ?? ""];
  const topic = topicName === title ? void 0 : topicName;
  const note = isRealNote(slug);
  const created = note ? getNoteDates(fileData).created : void 0;
  const series = seriesOf(fileData);
  const episode = seriesLabel(fileData);
  const stamp = { fontFamily: "Anton", letterSpacing: "0.06em", textTransform: "uppercase" };
  return /* @__PURE__ */ u2(
    "div",
    {
      style: {
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        backgroundColor: c2.light,
        padding: "56px 72px 48px"
      },
      children: [
        /* @__PURE__ */ u2(
          "div",
          {
            style: {
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              borderTop: `8px solid ${c2.secondary}`,
              borderBottom: `1.5px solid ${c2.secondary}`,
              padding: "16px 0 14px",
              fontSize: 30,
              ...stamp
            },
            children: [
              /* @__PURE__ */ u2("span", { style: { color: c2.dark }, children: cfg.pageTitle }),
              topic && /* @__PURE__ */ u2("span", { style: { color: c2.secondary }, children: topic })
            ]
          }
        ),
        /* @__PURE__ */ u2(
          "div",
          {
            style: {
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              flexGrow: 1,
              gap: 20
            },
            children: [
              /* @__PURE__ */ u2(
                "div",
                {
                  style: {
                    display: "block",
                    fontFamily: "Hahmlet",
                    fontWeight: 900,
                    fontSize: titleSize(title),
                    lineHeight: 1.22,
                    letterSpacing: "-0.02em",
                    color: c2.dark,
                    lineClamp: 3
                  },
                  children: title
                }
              ),
              subtitle && /* @__PURE__ */ u2("div", { style: { display: "flex", fontFamily: "Hahmlet", fontWeight: 700, fontSize: 32, color: c2.darkgray }, children: subtitle }),
              series && /* @__PURE__ */ u2("div", { style: { display: "flex", fontFamily: "Hahmlet", fontWeight: 700, fontSize: 30, color: c2.darkgray }, children: `${opts.seriesTitles[series] ?? series}${episode ? ` \xB7 ${episode}` : ""}` })
            ]
          }
        ),
        /* @__PURE__ */ u2(
          "div",
          {
            style: {
              display: "flex",
              justifyContent: "space-between",
              borderTop: `1px solid ${c2.lightgray}`,
              paddingTop: 18,
              fontSize: 26,
              color: c2.gray,
              ...stamp
            },
            children: [
              /* @__PURE__ */ u2("span", { children: created ? formatYmd(created).replace(/-/g, ".") : "" }),
              /* @__PURE__ */ u2("span", { children: cfg.baseUrl })
            ]
          }
        )
      ]
    }
  );
};
var OgCard = (userOpts) => {
  const opts = { seriesTitles: {}, ...userOpts };
  let counts = /* @__PURE__ */ new Map();
  const inner = CustomOgImages({ imageStructure: card(opts, () => counts) });
  const count = (content) => {
    counts = listingCounts(content.map(([, vfile]) => vfile.data));
  };
  const withAnton = (ctx) => {
    const theme = ctx.cfg.configuration.theme;
    return {
      ...ctx,
      cfg: {
        ...ctx.cfg,
        configuration: {
          ...ctx.cfg.configuration,
          theme: {
            ...theme,
            typography: {
              ...theme.typography,
              header: { name: "Hahmlet", weights: [700, 900] },
              body: { name: "Anton", weights: [400] }
            }
          }
        }
      }
    };
  };
  return {
    ...inner,
    emit: (ctx, content, resources) => {
      count(content);
      return inner.emit(withAnton(ctx), content, resources);
    },
    partialEmit: inner.partialEmit ? (ctx, content, resources, events) => {
      count(content);
      return inner.partialEmit(withAnton(ctx), content, resources, events);
    } : void 0,
    // 주의: 업스트림 head는 filePath 없는 가상 페이지를 기본 이미지로 돌린다(카드는 이미 생성됨) — 목록 페이지만 채워서 넘긴다.
    externalResources: (ctx) => {
      const resources = inner.externalResources?.(ctx);
      return {
        ...resources,
        additionalHead: resources?.additionalHead?.map(
          (head) => typeof head === "function" ? (page) => {
            const data = page;
            return head(listingKind(data) ? { ...data, filePath: data.slug } : page);
          } : head
        )
      };
    }
  };
};

export { OgCard };
//# sourceMappingURL=index.js.map
//# sourceMappingURL=index.js.map