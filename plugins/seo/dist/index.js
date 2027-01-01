import fs from 'fs/promises';
import path2 from 'path';

// src/emitter.ts
function joinSegments(...segments) {
  return segments.filter((segment) => segment.length > 0).join("/").replace(/\/+/g, "/");
}
"function" == typeof Promise ? Promise.prototype.then.bind(Promise.resolve()) : setTimeout, Math.random().toString(8);
function isRelativeURL(s2) {
  const validStart = /^\.{1,2}/.test(s2);
  const validEnding = !endsWith(s2, "index");
  return validStart && validEnding && ![".md", ".html"].includes(getFileExtension(s2) ?? "");
}
function simplifySlug(fp) {
  const res = stripSlashes(trimSuffix(fp, "index"), true);
  return res.length === 0 ? "/" : res;
}
function joinSegments2(...args) {
  if (args.length === 0) {
    return "";
  }
  let joined = args.filter((segment) => segment !== "" && segment !== "/").map((segment) => stripSlashes(segment)).join("/");
  const first = args[0];
  const last = args[args.length - 1];
  if (first?.startsWith("/")) {
    joined = "/" + joined;
  }
  if (last?.endsWith("/")) {
    joined = joined + "/";
  }
  return joined;
}
function endsWith(s2, suffix) {
  return s2 === suffix || s2.endsWith("/" + suffix);
}
function trimSuffix(s2, suffix) {
  if (endsWith(s2, suffix)) {
    s2 = s2.slice(0, -suffix.length);
  }
  return s2;
}
function stripSlashes(s2, onlyStripPrefix) {
  if (s2.startsWith("/")) {
    s2 = s2.substring(1);
  }
  if (!onlyStripPrefix && s2.endsWith("/")) {
    s2 = s2.slice(0, -1);
  }
  return s2;
}
function getFileExtension(s2) {
  return s2.match(/\.[A-Za-z0-9]+$/)?.[0];
}
function pathToRoot(slug2) {
  let rootPath = slug2.split("/").filter((x2) => x2 !== "").slice(0, -1).map((_2) => "..").join("/");
  if (rootPath.length === 0) {
    rootPath = ".";
  }
  return rootPath;
}
function resolveRelative(current, target) {
  const res = joinSegments2(pathToRoot(current), simplifySlug(target));
  return res;
}
var defaultOptions = {
  enableCaseRedirects: true
};
var write = async (ctx, slug2, ext, content) => {
  const pathToPage = joinSegments(ctx.argv.output, slug2 + ext);
  const dir = path2.dirname(pathToPage);
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(pathToPage, content);
  return pathToPage;
};
function redirectHtml(title, redirectUrl) {
  return `<!DOCTYPE html>
<html lang="en-us">
<head>
<title>${title}</title>
<link rel="canonical" href="${redirectUrl}">
<meta name="robots" content="noindex">
<meta charset="utf-8">
<meta http-equiv="refresh" content="0; url=${redirectUrl}">
</head>
</html>
`;
}
function slugifyPathPreserveCase(s2) {
  return s2.split("/").map(
    (segment) => segment.replace(/\s/g, "-").replace(/&/g, "-and-").replace(/%/g, "-percent").replace(/\?/g, "").replace(/#/g, "")
  ).join("/").replace(/\/$/, "");
}
function slugifyFilePathPreserveCase(fp) {
  fp = stripSlashes(fp);
  const ext = getFileExtension(fp);
  const withoutFileExt = fp.replace(new RegExp((ext ?? "") + "$"), "");
  const finalExt = [".md", ".html", void 0].includes(ext) ? "" : ext ?? "";
  let slug2 = slugifyPathPreserveCase(withoutFileExt);
  if (endsWith(slug2, "_index")) {
    slug2 = slug2.replace(/_index$/, "index");
  }
  const segments = slug2.split("/");
  if (segments.length >= 2 && segments[segments.length - 1] === segments[segments.length - 2]) {
    segments[segments.length - 1] = "index";
    slug2 = segments.join("/");
  }
  return slug2 + finalExt;
}
var _fsCaseSensitive;
async function isFsCaseSensitive(outputDir) {
  if (_fsCaseSensitive !== void 0) return _fsCaseSensitive;
  try {
    const probeDir = path2.join(outputDir, ".quartz-case-probe");
    await fs.mkdir(probeDir, { recursive: true });
    const probeLower = path2.join(probeDir, "a");
    const probeUpper = path2.join(probeDir, "A");
    await fs.writeFile(probeLower, "");
    try {
      await fs.access(probeUpper);
      const statLower = await fs.stat(probeLower);
      const statUpper = await fs.stat(probeUpper);
      _fsCaseSensitive = statLower.ino !== statUpper.ino;
    } catch {
      _fsCaseSensitive = true;
    }
    await fs.rm(probeDir, { recursive: true, force: true });
  } catch {
    _fsCaseSensitive = true;
  }
  return _fsCaseSensitive;
}
async function* processAliases(ctx, file, emittedPaths) {
  const ogSlug = simplifySlug(file.data.slug);
  for (const aliasTarget of file.data.aliases ?? []) {
    const aliasTargetSlug = isRelativeURL(aliasTarget) ? path2.normalize(path2.join(ogSlug, "..", aliasTarget)) : aliasTarget;
    emittedPaths.add(aliasTargetSlug);
    const redirUrl = resolveRelative(aliasTargetSlug, ogSlug);
    yield write(ctx, aliasTargetSlug, ".html", redirectHtml(ogSlug, redirUrl));
  }
}
async function* processCaseRedirects(ctx, file, emittedPaths) {
  const data = file.data;
  const relativePath = data.relativePath;
  const slug2 = data.slug;
  if (!relativePath || !slug2) return;
  const caseSensitive = await isFsCaseSensitive(ctx.argv.output);
  if (!caseSensitive) return;
  const casePreservedSlug = slugifyFilePathPreserveCase(relativePath);
  if (casePreservedSlug === slug2) return;
  const simplifiedSlug = simplifySlug(slug2);
  const simplifiedCasePreserved = casePreservedSlug.replace(/\/index$/, "/");
  if (emittedPaths.has(casePreservedSlug) || emittedPaths.has(simplifiedCasePreserved)) return;
  emittedPaths.add(casePreservedSlug);
  const redirUrl = resolveRelative(casePreservedSlug, simplifiedSlug);
  yield write(ctx, casePreservedSlug, ".html", redirectHtml(simplifiedSlug, redirUrl));
}
var AliasRedirects = (opts) => {
  const options = { ...defaultOptions, ...opts };
  return {
    name: "AliasRedirects",
    async *emit(ctx, content) {
      const emittedPaths = /* @__PURE__ */ new Set();
      for (const [_tree, file] of content) {
        yield* processAliases(ctx, file, emittedPaths);
        if (options.enableCaseRedirects) {
          yield* processCaseRedirects(ctx, file, emittedPaths);
        }
      }
    },
    async *partialEmit(ctx, _content, _resources, changeEvents) {
      const emittedPaths = /* @__PURE__ */ new Set();
      for (const changeEvent of changeEvents) {
        if (!changeEvent.file) continue;
        if (changeEvent.type === "add" || changeEvent.type === "change") {
          yield* processAliases(ctx, changeEvent.file, emittedPaths);
          if (options.enableCaseRedirects) {
            yield* processCaseRedirects(ctx, changeEvent.file, emittedPaths);
          }
        }
      }
    }
  };
};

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
function getListDate(file) {
  const { created, revised } = getNoteDates(file);
  return revised ?? created;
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
var topicAnchor = (key) => `topic-${key}`;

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
function folderTitle(path3, overrides = {}) {
  const segment = path3.split("/").pop() ?? path3;
  return overrides[path3] ?? overrides[segment] ?? TOPIC_NAMES[segment] ?? titleCase(segment);
}
var plural = (n2, word) => `${n2} ${word}${n2 === 1 ? "" : "s"}`;

// ../_shared/feed.ts
function recentNotes(content, limit) {
  const items = [];
  for (const [, file] of content) {
    const data = file.data;
    const slug = data.slug;
    if (!isListedNote({ slug, unlisted: data.unlisted, frontmatter: data.frontmatter })) continue;
    const date = getListDate(data) ?? data.dates?.modified;
    if (!(date instanceof Date)) continue;
    items.push({
      slug,
      title: data.frontmatter?.title ?? slug,
      description: data.description ?? "",
      date
    });
  }
  items.sort((a2, b2) => b2.date.getTime() - a2.date.getTime() || a2.title.localeCompare(b2.title));
  return items.slice(0, limit);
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
function toEntry(file) {
  const index = seriesIndexOf(file);
  if (index === void 0 || !isListedNote(file)) return void 0;
  const question = file.frontmatter?.series_question;
  return {
    file,
    index,
    title: String(file.frontmatter?.title ?? file.slug),
    question: question == null || String(question).trim() === "" ? void 0 : String(question).trim()
  };
}
function getSeriesEntries(series, allFiles) {
  return allFiles.filter((f3) => seriesOf(f3) === series).map(toEntry).filter((e2) => e2 !== void 0).sort(
    (a2, b2) => a2.index - b2.index || a2.title.localeCompare(b2.title, "ko", { numeric: true })
  );
}

// ../_shared/path.ts
function endsWith2(s2, suffix) {
  return s2 === suffix || s2.endsWith("/" + suffix);
}
function trimSuffix2(s2, suffix) {
  return endsWith2(s2, suffix) ? s2.slice(0, -suffix.length) : s2;
}
function stripSlashes2(s2, onlyStripPrefix) {
  if (s2.startsWith("/")) s2 = s2.substring(1);
  return s2;
}
function simplifySlug2(fp) {
  const res = stripSlashes2(trimSuffix2(fp, "index"));
  return res.length === 0 ? "/" : res;
}

// src/meta.ts
var defaults = {
  lang: "ko",
  author: "",
  sameAs: [],
  seriesTitles: {},
  signals: { search: "yes", "ai-input": "yes", "ai-train": "no" },
  blockedBots: [],
  noindexHosts: [],
  license: "",
  licenseUrl: "",
  issuesUrl: "",
  policyUpdated: "",
  llmsNotes: 30,
  indexNowKey: ""
};
var resolveOptions = (opts) => ({ ...defaults, ...opts });
var POLICY_SLUG = "source-policy";
function canonicalUrl(base, slug) {
  const simple = simplifySlug2(slug);
  return `https://${base}/${simple === "/" ? "" : encodeURI(simple)}`;
}

// src/emitter.ts
function robotsTxt(base, opts) {
  const signals = Object.entries(opts.signals).map(([k2, v2]) => `${k2}=${v2}`).join(", ");
  const blocked = opts.blockedBots.length ? `${opts.blockedBots.map((b2) => `User-agent: ${b2}`).join("\n")}
Disallow: /

` : "";
  return `# ${base} \u2014 AI use policy: ${canonicalUrl(base, POLICY_SLUG)}
User-agent: *
Content-Signal: ${signals}
Allow: /
Disallow: /static/contentIndex.json

${blocked}Sitemap: https://${base}/sitemap.xml
`;
}
var headersFile = (opts) => opts.noindexHosts.map((host) => `https://${host}/*
  X-Robots-Tag: noindex
`).join("\n");
var oneLine = (s2) => s2.replace(/\s+/g, " ").replace(/[[\]]/g, "\\$&").trim();
function llmsTxt(ctx, content, opts) {
  const { baseUrl: base = "", pageTitle = "" } = ctx.cfg.configuration;
  const all = content.map((c2) => c2[1].data);
  const link = (title, slug) => `[${oneLine(title)}](${canonicalUrl(base, slug)})`;
  const intro = all.find((f3) => f3.slug === "index")?.frontmatter?.description;
  const topics = TOPICS.map(
    (t2) => `- [${t2.label}](${canonicalUrl(base, "topics")}#${topicAnchor(t2.key)})`
  );
  const present = new Set(all.map(seriesOf).filter(Boolean));
  const order = [.../* @__PURE__ */ new Set([...Object.keys(opts.seriesTitles), ...present])];
  const series = order.flatMap((key) => {
    const entries = getSeriesEntries(key, all);
    const first = entries[0];
    if (!first) return [];
    const title = opts.seriesTitles[key] ?? key;
    return [`- ${link(title, first.file.slug)}: ${entries.length} notes`];
  });
  const notes = recentNotes(content, opts.llmsNotes).map(
    (n2) => `- ${link(n2.title, n2.slug)}${n2.description ? `: ${oneLine(n2.description)}` : ""}`
  );
  return `# ${pageTitle}
${intro ? `
> ${oneLine(String(intro))}
` : ""}
## Topics

${topics.join("\n")}

## Series

${series.join("\n")}

## Recent notes

${notes.join("\n")}

## Policy

- ${link("Source Policy", POLICY_SLUG)}: citation, corrections, license and AI use
`;
}
async function write2(ctx, name, body) {
  const out = path2.join(ctx.argv.output, name);
  await fs.mkdir(path2.dirname(out), { recursive: true });
  await fs.writeFile(out, body);
  return out;
}
async function fixSocialUrls(ctx, content) {
  const base = ctx.cfg.configuration.baseUrl ?? "";
  await Promise.all(
    content.map(async ([, file]) => {
      const slug = file.data.slug;
      if (!slug) return;
      const out = path2.join(ctx.argv.output, `${slug}.html`);
      const html = await fs.readFile(out, "utf8").catch(() => void 0);
      if (!html) return;
      const url = canonicalUrl(base, slug);
      let fixed = html.replace(
        /(<meta property="(?:og|twitter):url" content=")[^"]*(")/g,
        (_2, head, tail) => `${head}${url}${tail}`
      );
      if (!fixed.includes('class="katex')) {
        fixed = fixed.replace(
          /(<link href="[^"]*\/katex\.min\.css" rel="stylesheet")/,
          `$1 media="print" onload="this.media='all'"`
        );
      }
      if (fixed !== html) await fs.writeFile(out, fixed);
    })
  );
}
async function cleanRedirect(ctx, file, lang) {
  const html = await fs.readFile(file, "utf8");
  await fs.writeFile(
    file,
    html.replace(/<link rel="canonical"[^>]*>\n/, "").replace('<html lang="en-us">', `<html lang="${lang}">`)
  );
  const target = html.match(/http-equiv="refresh" content="0; url=([^"]+)"/)?.[1];
  if (!target) return void 0;
  const from = "/" + path2.relative(ctx.argv.output, file).split(path2.sep).join("/").replace(/\.html$/, "");
  return [from, path2.posix.resolve(path2.posix.dirname(from), target)];
}
function redirectsFile(pairs) {
  const lines = /* @__PURE__ */ new Set();
  for (const [from, to] of pairs) {
    const dest = encodeURI(to);
    lines.add(`${from} ${dest} 301`);
    lines.add(`${encodeURI(from)} ${dest} 301`);
  }
  return [...lines].join("\n") + "\n";
}
var SeoEmitter = (userOpts) => {
  const opts = resolveOptions(userOpts);
  const aliases = AliasRedirects();
  const emitSite = async (ctx, content, redirects) => {
    await fixSocialUrls(ctx, content);
    const base = ctx.cfg.configuration.baseUrl ?? "";
    const headers = path2.join(ctx.argv.output, "_headers");
    const existing = await fs.readFile(headers, "utf8").catch(() => "");
    const rules = headersFile(opts);
    return Promise.all([
      write2(ctx, "robots.txt", robotsTxt(base, opts)),
      write2(ctx, "llms.txt", llmsTxt(ctx, content, opts)),
      write2(ctx, "_headers", existing.includes(rules) ? existing : `${existing}${rules}`),
      write2(ctx, "_redirects", redirectsFile(redirects)),
      ...opts.indexNowKey ? [write2(ctx, `${opts.indexNowKey}.txt`, opts.indexNowKey)] : []
    ]);
  };
  return {
    name: "Seo",
    async *emit(ctx, content, resources) {
      const redirects = [];
      for await (const file of aliases.emit(ctx, content)) {
        const pair = await cleanRedirect(ctx, file, opts.lang);
        if (pair) redirects.push(pair);
        yield file;
      }
      yield* await emitSite(ctx, content, redirects);
    },
    async *partialEmit(ctx, content, resources, changeEvents) {
      const redirects = [];
      for await (const file of aliases.partialEmit(ctx, content, resources, changeEvents)) {
        const pair = await cleanRedirect(ctx, file, opts.lang);
        if (pair) redirects.push(pair);
        yield file;
      }
      yield* await emitSite(ctx, content, redirects);
    }
  };
};

// ../_shared/topicIndex.ts
function folderNameResolver(trie) {
  const t2 = trie;
  return (path3) => {
    const node = typeof t2?.findNode === "function" ? t2.findNode(path3.split("/")) : void 0;
    return node?.isFolder && node.displayName ? node.displayName : folderTitle(path3);
  };
}

// node_modules/preact/dist/preact.mjs
var n;
var l;
var u;
var w = [];
function k(l2, u3, t2) {
  var i2, r2, o2, e2 = {};
  for (o2 in u3) "key" == o2 ? i2 = u3[o2] : "ref" == o2 ? r2 = u3[o2] : e2[o2] = u3[o2];
  if (arguments.length > 2 && (e2.children = arguments.length > 3 ? n.call(arguments, 2) : t2), "function" == typeof l2 && null != l2.defaultProps) for (o2 in l2.defaultProps) void 0 === e2[o2] && (e2[o2] = l2.defaultProps[o2]);
  return x(l2, e2, i2, r2, null);
}
function x(n2, t2, i2, r2, o2) {
  var e2 = { type: n2, props: t2, key: i2, ref: r2, __k: null, __: null, __b: 0, __e: null, __c: null, constructor: void 0, __v: null == o2 ? ++u : o2, __i: -1, __u: 0 };
  return null != l.vnode && l.vnode(e2), e2;
}
function S(n2) {
  return n2.children;
}
n = w.slice, l = { __e: function(n2, l2, u3, t2) {
  for (var i2, r2, o2; l2 = l2.__; ) if ((i2 = l2.__c) && !i2.__) try {
    if ((r2 = i2.constructor) && null != r2.getDerivedStateFromError && (i2.setState(r2.getDerivedStateFromError(n2)), o2 = i2.__d), null != i2.componentDidCatch && (i2.componentDidCatch(n2, t2 || {}), o2 = i2.__d), o2) return i2.__E = i2;
  } catch (l3) {
    n2 = l3;
  }
  throw n2;
} }, u = 0, "function" == typeof Promise ? Promise.prototype.then.bind(Promise.resolve()) : setTimeout, Math.random().toString(8);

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

// src/components/SourcePolicy.tsx
function SourcePolicyContent(opts) {
  const allows = (key) => opts.signals[key] === "yes";
  const SourcePolicy = ({ cfg }) => {
    const { baseUrl: base = "" } = cfg;
    return /* @__PURE__ */ u2("article", { class: "source-policy popover-hint", children: [
      /* @__PURE__ */ u2("h2", { id: "how-to-cite", children: "How to cite" }),
      /* @__PURE__ */ u2("p", { children: [
        "\uC778\uC6A9\uD560 \uB54C\uB294 ",
        /* @__PURE__ */ u2("strong", { children: "Haejun Records \u2014 <\uAE00 \uC81C\uBAA9>" }),
        " \uD615\uC2DD\uC758 \uC774\uB984\uACFC \uD574\uB2F9 \uAE00\uC758 \uC815\uC2DD URL(",
        /* @__PURE__ */ u2("code", { children: [
          canonicalUrl(base, "index"),
          "\u2026"
        ] }),
        ")\uC744 \uD568\uAED8 \uC801\uC5B4 \uC8FC\uC138\uC694."
      ] }),
      /* @__PURE__ */ u2("h2", { id: "facts-and-interpretation", children: "What's fact vs. interpretation" }),
      /* @__PURE__ */ u2("ul", { children: [
        /* @__PURE__ */ u2("li", { children: [
          /* @__PURE__ */ u2("strong", { children: "\uC0AC\uC2E4" }),
          " \u2014 \uACF5\uC2DD \uBB38\uC11C\xB7\uD45C\uC900\xB7\uC6D0\uC790\uB8CC\uC5D0 \uADFC\uAC70\uD55C \uC124\uBA85\uC785\uB2C8\uB2E4."
        ] }),
        /* @__PURE__ */ u2("li", { children: [
          /* @__PURE__ */ u2("strong", { children: "\uC9C1\uC811 \uC2E4\uD5D8" }),
          " \u2014 \uC81C \uD658\uACBD\uC5D0\uC11C \uC2E4\uD589\uD574 \uD655\uC778\uD55C \uACB0\uACFC\uC785\uB2C8\uB2E4. \uBC84\uC804\uACFC \uD658\uACBD\uC774 \uB2E4\uB974\uBA74 \uACB0\uACFC\uAC00 \uB2EC\uB77C\uC9C8 \uC218 \uC788\uC2B5\uB2C8\uB2E4."
        ] }),
        /* @__PURE__ */ u2("li", { children: [
          /* @__PURE__ */ u2("strong", { children: "\uD574\uC11D" }),
          " \u2014 \uC704 \uB450 \uAC00\uC9C0\uB97C \uBC14\uD0D5\uC73C\uB85C \uD55C \uC81C \uC758\uACAC\uACFC \uC815\uB9AC\uC785\uB2C8\uB2E4. \uD2C0\uB9B4 \uC218 \uC788\uC73C\uB2C8 \uC0AC\uC2E4\uCC98\uB7FC \uC778\uC6A9\uD558\uC9C0 \uB9D0\uC544 \uC8FC\uC138\uC694."
        ] })
      ] }),
      /* @__PURE__ */ u2("h2", { id: "corrections", children: "Corrections" }),
      /* @__PURE__ */ u2("p", { children: [
        "\uD2C0\uB9B0 \uB0B4\uC6A9\uC744 \uBC1C\uACAC\uD558\uBA74 ",
        /* @__PURE__ */ u2("a", { href: opts.issuesUrl, children: "GitHub Issues" }),
        "\uC5D0 \uC54C\uB824 \uC8FC\uC138\uC694. \uD655\uC778\uD55C \uB4A4 \uD574\uB2F9 \uAE00\uC744 \uACE0\uCE69\uB2C8\uB2E4."
      ] }),
      opts.license && /* @__PURE__ */ u2(S, { children: [
        /* @__PURE__ */ u2("h2", { id: "license", children: "License" }),
        /* @__PURE__ */ u2("p", { children: [
          opts.license,
          opts.licenseUrl && /* @__PURE__ */ u2(S, { children: [
            " ",
            /* @__PURE__ */ u2("a", { href: opts.licenseUrl, children: opts.licenseUrl })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ u2("h2", { id: "ai-use", children: "AI use" }),
      /* @__PURE__ */ u2("ul", { children: [
        /* @__PURE__ */ u2("li", { children: [
          "\uAC80\uC0C9 \uC0C9\uC778: ",
          allows("search") ? "\uD5C8\uC6A9\uD569\uB2C8\uB2E4." : "\uD5C8\uC6A9\uD558\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4."
        ] }),
        /* @__PURE__ */ u2("li", { children: [
          "AI \uB2F5\uBCC0\uC758 \uADFC\uAC70\xB7\uC778\uC6A9, \uC0AC\uC6A9\uC790 \uC694\uCCAD\uC5D0 \uB530\uB978 \uC5F4\uB78C:",
          " ",
          allows("ai-input") ? "\uD5C8\uC6A9\uD569\uB2C8\uB2E4." : "\uD5C8\uC6A9\uD558\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4."
        ] }),
        /* @__PURE__ */ u2("li", { children: [
          "AI \uBAA8\uB378 \uD559\uC2B5: ",
          allows("ai-train") ? "\uD5C8\uC6A9\uD569\uB2C8\uB2E4." : "\uD5C8\uC6A9\uD558\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4."
        ] }),
        /* @__PURE__ */ u2("li", { children: "\uB0B4\uC6A9\uC744 \uC778\uC6A9\uD558\uAC70\uB098 \uC694\uC57D\uD560 \uB54C\uB294 \uC6D0\uBB38 \uB9C1\uD06C\uB97C \uD568\uAED8 \uBCF4\uC5EC \uC8FC\uC138\uC694." })
      ] }),
      /* @__PURE__ */ u2("p", { children: [
        "\uAC19\uC740 \uB0B4\uC6A9\uC744 ",
        /* @__PURE__ */ u2("a", { href: "/robots.txt", children: "robots.txt" }),
        "\uC758 ",
        /* @__PURE__ */ u2("code", { children: "Content-Signal" }),
        "\uACFC \uD559\uC2B5\uC6A9 \uD06C\uB864\uB7EC \uCC28\uB2E8 \uADDC\uCE59\uC73C\uB85C\uB3C4 \uC54C\uB9BD\uB2C8\uB2E4."
      ] })
    ] });
  };
  return SourcePolicy;
}

// src/pageType.ts
var neverMatch = () => false;
var DESCRIPTION_MAX = 160;
function firstParagraph(node) {
  if (node.type === "element" && node.tagName === "p") {
    const text = textOf(node).replace(/\s+/g, " ").trim();
    if (text) return text;
  }
  for (const child of node.children ?? []) {
    const found = firstParagraph(child);
    if (found) return found;
  }
  return "";
}
var textOf = (node) => node.type === "text" ? node.value : (node.children ?? []).map(textOf).join("");
function clip(text) {
  if (text.length <= DESCRIPTION_MAX) return text;
  const cut = text.slice(0, DESCRIPTION_MAX - 1);
  const space = cut.lastIndexOf(" ");
  return `${space > 120 ? cut.slice(0, space) : cut}\u2026`;
}
function listingOf(slug, all, folderName, site) {
  const listed = () => all.filter((f3) => isListedNote(f3));
  const describe = (notes, text) => ({
    notes,
    description: `${text} \u2014 ${site}`
  });
  if (slug === "topics") {
    const notes = listed();
    return describe(notes, `${plural(notes.length, "note")} across ${TOPICS.length} topics`);
  }
  if (slug === "archive") {
    const notes = listed();
    return describe(notes, `All ${plural(notes.length, "note")} by year`);
  }
  const tagsOf = (f3) => (f3.frontmatter?.tags ?? []).map(String);
  if (slug === "tags" || slug === "tags/index") {
    const notes = listed();
    return describe(notes, `Browse ${plural(notes.length, "note")} by tag`);
  }
  if (slug.startsWith("tags/")) {
    const tag = slug.slice("tags/".length).replace(/\/index$/, "");
    const notes = listed().filter(
      (f3) => tagsOf(f3).some((t2) => t2 === tag || t2.startsWith(tag + "/"))
    );
    return describe(notes, `${plural(notes.length, "note")} on ${tag}`);
  }
  if (slug.endsWith("/index")) {
    const folder = slug.slice(0, -"/index".length);
    const notes = listed().filter((f3) => f3.slug.startsWith(folder + "/"));
    return describe(notes, `${plural(notes.length, "note")} on ${folderName(folder)}`);
  }
  return void 0;
}
var latest = (notes) => notes.reduce((acc, f3) => {
  const d2 = f3.dates?.modified;
  return d2 && (!acc || d2 > acc) ? d2 : acc;
}, void 0);
var SeoPage = (userOpts) => {
  const opts = resolveOptions(userOpts);
  return {
    name: "SeoPage",
    priority: 1,
    match: neverMatch,
    generate() {
      const page = {
        slug: POLICY_SLUG,
        title: "Source Policy",
        data: {}
      };
      return [page];
    },
    layout: "policy",
    body: () => SourcePolicyContent(opts),
    treeTransforms: (ctx) => [
      (root, slug, componentData) => {
        const data = componentData.fileData;
        const { baseUrl: base = "", pageTitle: site = "" } = ctx.cfg.configuration;
        const all = componentData.allFiles;
        const folderName = folderNameResolver(componentData.ctx.trie);
        const frontmatter = data.frontmatter ??= {};
        frontmatter.lang = opts.lang;
        const listing = listingOf(slug, all, folderName, site);
        const current = String(
          frontmatter.socialDescription ?? frontmatter.description ?? data.description ?? ""
        ).trim();
        let description = current === "No description provided" ? "" : current;
        if (slug === "404") description = `Page not found \u2014 ${site}`;
        else if (slug === POLICY_SLUG) {
          description = `Citation, facts and interpretation, corrections, license and AI use policy \u2014 ${site}`;
        } else if (!description) {
          description = listing?.description ?? clip(firstParagraph(root));
        }
        if (description !== current) frontmatter.socialDescription = description;
        const updated = slug === POLICY_SLUG ? toDate(opts.policyUpdated) : latest(listing?.notes ?? []);
        if (updated && !data.dates) {
          data.dates = { created: updated, modified: updated, published: updated };
          data.defaultDateType = "modified";
        }
        const url = canonicalUrl(base, slug);
        const home = canonicalUrl(base, "index");
        const person = {
          "@type": "Person",
          name: opts.author,
          url: home,
          sameAs: opts.sameAs.map((l2) => l2.href)
        };
        if (slug === "index") {
          data.jsonLd = {
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "WebSite",
                name: site,
                url: home,
                inLanguage: opts.lang,
                publisher: person
              },
              person
            ]
          };
          return;
        }
        if (!isRealNote(slug) || data.unlisted === true) return;
        const { created, revised, updated: edited } = getNoteDates(data);
        const published = created ?? revised;
        const modified = latestOf(latestOf(published, revised), edited);
        const series = seriesOf(data);
        const first = series ? getSeriesEntries(series, all)[0] : void 0;
        const parts = slug.split("/");
        const crumbs = [
          { name: "Home", item: home },
          ...parts.slice(0, -1).map((_2, i2) => {
            const path3 = parts.slice(0, i2 + 1).join("/");
            return { name: folderName(path3), item: canonicalUrl(base, `${path3}/index`) };
          }),
          { name: String(frontmatter.title ?? slug), item: url }
        ];
        data.jsonLd = {
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "BlogPosting",
              headline: String(frontmatter.title ?? slug),
              description,
              datePublished: published?.toISOString(),
              dateModified: modified?.toISOString(),
              author: person,
              publisher: person,
              inLanguage: opts.lang,
              license: opts.licenseUrl || void 0,
              mainEntityOfPage: url,
              isPartOf: series ? {
                "@type": "CreativeWorkSeries",
                name: opts.seriesTitles[series] ?? series,
                url: first ? canonicalUrl(base, first.file.slug) : void 0
              } : void 0
            },
            {
              "@type": "BreadcrumbList",
              itemListElement: crumbs.map((c2, i2) => ({
                "@type": "ListItem",
                position: i2 + 1,
                ...c2
              }))
            }
          ]
        };
      }
    ]
  };
};
var latestOf = (a2, b2) => a2 && b2 ? a2 > b2 ? a2 : b2 : a2 ?? b2;

// src/transformer.ts
var SeoTransformer = () => ({
  name: "SeoHead",
  markdownPlugins: () => [],
  externalResources(ctx) {
    const { baseUrl = "", pageTitle = "" } = ctx.cfg.configuration;
    const head = (data) => {
      const slug = data.slug;
      const missing = slug === "404";
      const jsonLd = data.jsonLd ? JSON.stringify(data.jsonLd).replace(/</g, "\\u003c") : void 0;
      return k(
        S,
        null,
        missing ? k("meta", { name: "robots", content: "noindex" }) : k("link", { rel: "canonical", href: canonicalUrl(baseUrl, slug) }),
        k("link", {
          rel: "alternate",
          type: "application/rss+xml",
          title: pageTitle,
          href: "/index.xml"
        }),
        jsonLd && k("script", {
          type: "application/ld+json",
          dangerouslySetInnerHTML: { __html: jsonLd }
        })
      );
    };
    return { additionalHead: [head] };
  }
});

export { SeoEmitter, SeoPage, SeoTransformer };
//# sourceMappingURL=index.js.map
//# sourceMappingURL=index.js.map