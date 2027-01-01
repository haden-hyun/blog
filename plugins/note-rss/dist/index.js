import fs from 'fs/promises';
import path from 'path';

// src/index.ts

// ../_shared/noteMeta.ts
function toDate(value) {
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? void 0 : value;
  if (typeof value !== "string" && typeof value !== "number") return void 0;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? void 0 : d;
}
function formatYmd(date) {
  return date.toLocaleDateString("sv-SE", { timeZone: "Asia/Seoul" });
}
function getNoteDates(file) {
  const created = file.dates?.created ?? file.dates?.published;
  const differs = (d, ...others) => d && !others.some((o) => o && formatYmd(o) === formatYmd(d)) ? d : void 0;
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
Object.fromEntries(TOPICS.map((t) => [t.key, t.label]));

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
  items.sort((a, b) => b.date.getTime() - a.date.getTime() || a.title.localeCompare(b.title));
  return items.slice(0, limit);
}

// src/index.ts
var defaultOptions = { limit: 30, slug: "index" };
var escapeXml = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
var cdata = (s) => `<![CDATA[${s.replace(/\]\]>/g, "]]]]><![CDATA[>")}]]>`;
function buildFeed(ctx, content, opts) {
  const cfg = ctx.cfg.configuration;
  const base = cfg.baseUrl ?? "";
  const pageTitle = cfg.pageTitle ?? "";
  const items = recentNotes(content, opts.limit).map((i) => ({
    ...i,
    url: `https://${base}/${encodeURI(i.slug)}`
  }));
  const body = items.map(
    (i) => `<item>
    <title>${escapeXml(i.title)}</title>
    <link>${i.url}</link>
    <guid>${i.url}</guid>
    <description>${cdata(i.description)}</description>
    <pubDate>${i.date.toUTCString()}</pubDate>
  </item>`
  ).join("");
  return `<?xml version="1.0" encoding="UTF-8" ?>
<rss version="2.0">
    <channel>
      <title>${escapeXml(pageTitle)}</title>
      <link>https://${base}</link>
      <description>Last ${items.length} notes on ${escapeXml(pageTitle)}</description>
      <generator>Quartz -- quartz.jzhao.xyz</generator>
      ${body}
    </channel>
  </rss>`;
}
var NoteRss = (userOpts) => {
  const opts = { ...defaultOptions, ...userOpts };
  const emitAll = async (ctx, content) => {
    const out = path.join(ctx.argv.output, `${opts.slug}.xml`);
    await fs.mkdir(path.dirname(out), { recursive: true });
    await fs.writeFile(out, buildFeed(ctx, content, opts));
    return [out];
  };
  return {
    name: "NoteRss",
    emit: (ctx, content) => emitAll(ctx, content),
    partialEmit: (ctx, content) => emitAll(ctx, content)
  };
};
var src_default = NoteRss;

export { src_default as default };
//# sourceMappingURL=index.js.map
//# sourceMappingURL=index.js.map