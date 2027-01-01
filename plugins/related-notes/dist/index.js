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
function titleCase(key) {
  return key.replace(/-/g, " ").replace(/\b\w/g, (c2) => c2.toUpperCase());
}
function folderTitle(path, overrides = {}) {
  const segment = path.split("/").pop() ?? path;
  return overrides[path] ?? overrides[segment] ?? TOPIC_NAMES[segment] ?? titleCase(segment);
}
function isFolderMirrorTag(slug, tag) {
  const dir = slug.split("/").slice(0, -1).join("/");
  return dir === tag || dir.startsWith(tag + "/");
}

// ../_shared/path.ts
function endsWith(s2, suffix) {
  return s2 === suffix || s2.endsWith("/" + suffix);
}
function trimSuffix(s2, suffix) {
  return endsWith(s2, suffix) ? s2.slice(0, -suffix.length) : s2;
}
function stripSlashes(s2, onlyStripPrefix) {
  if (s2.startsWith("/")) s2 = s2.substring(1);
  if (!onlyStripPrefix && s2.endsWith("/")) s2 = s2.slice(0, -1);
  return s2;
}
function simplifySlug(fp) {
  const res = stripSlashes(trimSuffix(fp, "index"), true);
  return res.length === 0 ? "/" : res;
}
function joinSegments(...args) {
  if (args.length === 0) return "";
  let joined = args.filter((segment) => segment !== "" && segment !== "/").map((segment) => stripSlashes(segment)).join("/");
  const first = args[0];
  const last = args[args.length - 1];
  if (first?.startsWith("/")) joined = "/" + joined;
  if (last?.endsWith("/")) joined = joined + "/";
  return joined;
}
function pathToRoot(slug) {
  const rootPath = slug.split("/").filter((x2) => x2 !== "").slice(0, -1).map(() => "..").join("/");
  return rootPath.length === 0 ? "." : rootPath;
}
function resolveRelative(current, target) {
  return joinSegments(pathToRoot(current), simplifySlug(target));
}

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

// src/components/moreIn.ts
var DAY = 864e5;
function pickMoreIn(note, pool, score, max = 3) {
  const near = (a2, b2) => Math.abs(a2.created - note.created) / DAY - Math.abs(b2.created - note.created) / DAY || a2.title.localeCompare(b2.title, "ko", { numeric: true });
  const ranked = (a2, b2) => score(b2) - score(a2) || near(a2, b2);
  const candidates = pool.filter((n2) => n2.slug !== note.slug && !(note.series && n2.series === note.series));
  const segs = note.folder.split("/").filter(Boolean);
  const picks = [];
  const seriesFolder = Boolean(note.series) && !candidates.some((n2) => n2.folder === note.folder);
  if (seriesFolder) {
    const firsts = candidates.filter((n2) => n2.topic === note.topic && n2.series && !candidates.some((m2) => m2.series === n2.series && (m2.ep ?? NaN) < (n2.ep ?? NaN))).sort(near);
    picks.push(...firsts.slice(0, max));
  }
  for (let d2 = segs.length; d2 >= 1 && picks.length < max; d2--) {
    const scope = segs.slice(0, d2).join("/");
    const inScope = (n2) => d2 === segs.length ? n2.folder === scope : `${n2.folder}/`.startsWith(`${scope}/`);
    const found = candidates.filter((n2) => inScope(n2) && !picks.includes(n2)).sort(d2 === segs.length ? near : ranked);
    picks.push(...found.slice(0, max - picks.length));
  }
  if (picks.length === 0) return null;
  let common = segs;
  for (const p2 of picks) {
    const s2 = p2.folder.split("/");
    let i2 = 0;
    while (i2 < common.length && s2[i2] === common[i2]) i2++;
    common = common.slice(0, i2);
  }
  if (common.length === 0) return null;
  const label = common.join("/");
  const named = [note, ...pool].find((n2) => `${n2.folder}/`.startsWith(`${label}/`));
  return { picks, label, labelName: named?.path[common.length - 1] ?? common[common.length - 1] };
}

// src/components/score.ts
var LINK = 100;
var SERIES = 50;
var SERIES_STEP = 10;
var SERIES_FLOOR = 20;
var TAG = 10;
var MIN_SCORE = 10;
var dirOf = (slug) => slug.split("/").slice(0, -1).join("/");
function commonDepth(a2, b2) {
  const pa = a2.split("/");
  const pb = b2.split("/");
  let i2 = 0;
  while (i2 < pa.length - 1 && i2 < pb.length - 1 && pa[i2] === pb[i2]) i2++;
  return i2;
}
function scoreRelated(self, notes, backlinkSlugs) {
  const df = /* @__PURE__ */ new Map();
  for (const n2 of notes) for (const t2 of new Set(n2.tags)) df.set(t2, (df.get(t2) ?? 0) + 1);
  const conceptTags = new Set(self.tags.filter((t2) => !isFolderMirrorTag(self.slug, t2)));
  const outgoing = new Set(self.links);
  const selfDir = dirOf(self.slug);
  const seriesRank = new Map(
    notes.filter((n2) => self.series && n2.series === self.series && n2.seriesIndex !== void 0).sort((a2, b2) => a2.seriesIndex - b2.seriesIndex).map((n2, i2) => [n2.slug, i2])
  );
  const scored = [];
  for (const n2 of notes) {
    if (n2.slug === self.slug) continue;
    let score = 0;
    if (outgoing.has(n2.slug) || backlinkSlugs.has(n2.slug)) score += LINK;
    if (self.series && n2.series === self.series) {
      const a2 = seriesRank.get(self.slug);
      const b2 = seriesRank.get(n2.slug);
      const dist = a2 !== void 0 && b2 !== void 0 ? Math.abs(a2 - b2) : Number.POSITIVE_INFINITY;
      score += Math.max(SERIES - SERIES_STEP * (dist - 1), SERIES_FLOOR);
    }
    for (const t2 of new Set(n2.tags)) {
      if (conceptTags.has(t2)) score += TAG * Math.log2(notes.length / (df.get(t2) ?? 1));
    }
    if (score >= MIN_SCORE) scored.push({ note: n2, score });
  }
  const sibling = (n2) => dirOf(n2.slug) === selfDir ? 1 : 0;
  return scored.sort(
    (a2, b2) => b2.score - a2.score || sibling(a2.note) - sibling(b2.note) || commonDepth(b2.note.slug, self.slug) - commonDepth(a2.note.slug, self.slug) || a2.note.title.localeCompare(b2.note.title, "ko", { numeric: true })
  );
}

// src/components/styles/relatedNotes.scss
var relatedNotes_default = ".page-footer .more-in {\n  display: grid;\n  grid-template-columns: 1fr auto;\n  align-items: baseline;\n  margin-top: 3rem;\n  padding-top: 1.25rem;\n  border-top: 1px solid var(--lightgray);\n}\n.page-footer .more-in > h3 {\n  margin: 0;\n}\n.page-footer .more-in .more-in-ko {\n  font-family: var(--headerFont);\n  font-weight: 700;\n  letter-spacing: 0;\n  text-transform: none;\n}\n.page-footer .more-in .more-in-all {\n  font-family: var(--bodyFont);\n  font-size: 0.75rem;\n  color: var(--secondary);\n}\n.page-footer .more-in > ol {\n  grid-column: 1/-1;\n  list-style: none;\n  margin: 0.75rem 0 0;\n  padding: 0;\n  display: grid;\n  gap: 0.75rem;\n}\n.page-footer .more-in li {\n  display: flex;\n  flex-direction: column;\n  gap: 0.1rem;\n  min-width: 0;\n}\n.page-footer .more-in li > a {\n  display: flex;\n  flex-direction: column;\n  gap: 0.1rem;\n  min-width: 0;\n  text-decoration: none;\n}\n.page-footer .more-in .more-in-title {\n  font-family: var(--headerFont);\n  font-size: 0.875rem;\n  font-weight: 700;\n  line-height: 1.5;\n  color: var(--secondary);\n}\n.page-footer .more-in li > a:hover .more-in-title {\n  color: var(--tertiary);\n}\n.page-footer .more-in .more-in-desc {\n  font-size: 0.8rem;\n  font-weight: 400;\n  line-height: 1.5;\n  color: var(--gray);\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n.page-footer .more-in .more-in-path {\n  font-family: var(--bodyFont);\n  font-size: 0.6875rem;\n  color: var(--gray);\n}";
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

// src/components/RelatedNotes.tsx
var defaultOptions = { folderTitles: {}, limit: 3 };
var HANGUL = /[\u3131-\u318e\uac00-\ud7a3]/;
var tagsOf = (f3) => {
  const raw = f3.frontmatter?.tags;
  return Array.isArray(raw) ? raw.map(String) : typeof raw === "string" && raw.trim() ? [raw.trim()] : [];
};
var RelatedNotes_default = ((userOpts) => {
  const opts = { ...defaultOptions, ...userOpts };
  const RelatedNotes = ({ fileData, allFiles }) => {
    const current = fileData;
    const slug = current.slug;
    if (!slug || !isListedNote(current)) return null;
    const files = allFiles;
    const backlinkSlugs = new Set(
      files.filter((f3) => f3.unlisted !== true && f3.links?.includes(slug)).map((f3) => f3.slug)
    );
    const toNote = (f3) => {
      const s2 = f3.slug;
      const segs = s2.split("/").slice(0, -1);
      const created = getNoteDates(f3).created?.getTime() ?? 0;
      return {
        slug: s2,
        title: String(f3.frontmatter?.title ?? s2),
        desc: String(f3.description ?? f3.frontmatter?.description ?? ""),
        folder: segs.join("/"),
        topic: segs[0] ?? "",
        path: segs.map((_2, i2) => folderTitle(segs.slice(0, i2 + 1).join("/"), opts.folderTitles)),
        series: seriesOf(f3),
        ep: seriesIndexOf(f3),
        created,
        tags: tagsOf(f3).filter((t2) => !isFolderMirrorTag(s2, t2))
      };
    };
    const listed = files.filter((f3) => isListedNote(f3));
    const self = listed.find((f3) => f3.slug === slug);
    if (!self) return null;
    const note = toNote(self);
    const pool = listed.filter((f3) => f3.slug === slug || !backlinkSlugs.has(f3.slug)).map(toNote);
    const scores = new Map(
      scoreRelated(
        { ...note, links: self.links ?? [], seriesIndex: note.ep },
        pool.map((n2) => ({ ...n2, links: files.find((f3) => f3.slug === n2.slug)?.links ?? [], seriesIndex: n2.ep })),
        backlinkSlugs
      ).map((r2) => [r2.note.slug, r2.score])
    );
    const result = pickMoreIn(note, pool, (n2) => scores.get(n2.slug) ?? 0, opts.limit);
    if (!result) return null;
    const total = listed.filter((f3) => `${f3.slug.split("/").slice(0, -1).join("/")}/`.startsWith(`${result.label}/`)).length;
    const depth = result.label.split("/").length;
    return /* @__PURE__ */ u2("section", { class: "more-in", "aria-labelledby": "more-in-label", children: [
      /* @__PURE__ */ u2("h3", { id: "more-in-label", children: [
        "More in ",
        /* @__PURE__ */ u2("span", { class: HANGUL.test(result.labelName) ? "more-in-name more-in-ko" : "more-in-name", children: result.labelName })
      ] }),
      /* @__PURE__ */ u2("a", { class: "more-in-all", href: resolveRelative(slug, `${result.label}/index`), children: [
        "All ",
        total,
        " notes \u2192"
      ] }),
      /* @__PURE__ */ u2("ol", { children: result.picks.map((p2) => /* @__PURE__ */ u2("li", { children: [
        /* @__PURE__ */ u2("a", { href: resolveRelative(slug, p2.slug), children: [
          /* @__PURE__ */ u2("span", { class: "more-in-title", children: p2.title }),
          p2.desc && /* @__PURE__ */ u2("span", { class: "more-in-desc", children: p2.desc })
        ] }),
        p2.folder !== note.folder && p2.path.length > depth && /* @__PURE__ */ u2("span", { class: "more-in-path", children: p2.path.slice(depth).join(" \u203A ") })
      ] })) })
    ] });
  };
  RelatedNotes.css = relatedNotes_default;
  return RelatedNotes;
});

export { RelatedNotes_default as RelatedNotes };
//# sourceMappingURL=index.js.map
//# sourceMappingURL=index.js.map