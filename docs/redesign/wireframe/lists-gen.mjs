// 목록·기타 와이어 6장을 만든다: node lists-gen.mjs → 같은 폴더의 {topics,folder,archive,tag,about,404}.html. HTML을 직접 고치지 말 것(다시 만들면 덮인다)
// 행 CSS는 folder-listing·topics-page·archive-page의 지금 값을 회색으로 옮긴 것이고, 각 HTML 안에 그대로 넣는다.
import { writeFileSync } from "node:fs"
const OUT = new URL("./", import.meta.url)

const CSS = `
.lw { max-width: var(--list); margin: 0 auto; container-type: inline-size; }
.lw.narrow { max-width: var(--body); }
.crumb { margin: 1.75rem 0 0; font-size: .85rem; line-height: 1.5; color: var(--ink-3); }
.crumb a { text-decoration: none; }
.lw h1 { font: 800 1.75rem/1.35 var(--f-head); letter-spacing: -.02em; margin: 2rem 0 0; }
.crumb + h1 { margin-top: .5rem; }
.l-meta { margin: 1.5rem 0 0; font-size: .85rem; line-height: 1.5; color: var(--ink-3); }
.chips ul { display: flex; flex-wrap: wrap; gap: .5rem; margin: .75rem 0 0; padding: 0; list-style: none; }
.chips a { display: inline-flex; align-items: center; gap: .4rem; min-height: 2.25rem; padding: 0 .85rem; border-radius: 6px; background: var(--fill-2); font: 700 .9rem/1.3 var(--f-head); text-decoration: none; }
.chips a span { font-weight: 600; font-variant-numeric: tabular-nums; color: var(--ink-3); }
@media (max-width: 600px) { .chips a { min-height: 2.75rem; } }
.sec { margin-top: 2.5rem; }
.sub { margin-top: 1.75rem; }
.lab { display: flex; align-items: baseline; gap: .75rem; padding-bottom: 10px; border-bottom: 1px solid var(--line); }
.lab h2, .lab h3 { margin: 0; font: 700 1.15rem/1.3 var(--f-head); scroll-margin-top: 1.5rem; }
.lab.is-sub { gap: .6rem; padding-bottom: 6px; }
.lab.is-sub h3 { font-size: .95rem; color: var(--ink-2); }
.cnt { font: .75rem/1.3 var(--f-mono); font-variant-numeric: tabular-nums; color: var(--ink-3); }
.open, .acts a { display: inline-flex; align-items: center; min-height: 2.75rem; font: 600 .85rem/1.3 var(--f-head); text-decoration: none; white-space: nowrap; }
.open { margin: -.75rem 0 -.75rem auto; gap: .25em; }
.lab.is-sub .open { font-size: .8rem; }
ul.rows { margin: 0; padding: 0; list-style: none; }
ul.rows > li { margin: 0; }
ul.root { margin-top: 1.75rem; border-top: 1px solid var(--line); }
.row { display: grid; grid-template-columns: 6.25rem minmax(0, 1fr); column-gap: 14px; align-items: baseline; min-height: 44px; padding: .6rem .4rem; border-bottom: 1px solid var(--line); line-height: 1.6; color: var(--ink-2); text-decoration: none; }
.row.trk, .row.ser, .row.tp { grid-template-columns: 6.25rem minmax(0, 1fr) auto; }
ul.rows > li:nth-child(even) > .row, ul.rows > li:nth-child(even) > details > summary.row { background: rgba(0,0,0,.035); }
.row:hover { background: rgba(0,0,0,.1) !important; }
.row:hover .t { text-decoration: underline; text-underline-offset: 3px; }
.meta { font: .72rem/1.3 var(--f-mono); font-variant-numeric: tabular-nums; color: var(--ink-3); white-space: nowrap; }
.end { justify-self: end; }
.no { font: 600 .8rem/1.3 var(--f-body); font-variant-numeric: tabular-nums; color: var(--ink-2); white-space: nowrap; }
.t { font: 620 .95rem/1.45 var(--f-head); color: var(--ink); }
.d { grid-column: 2 / -1; margin-top: .15rem; overflow: hidden; font-size: .82rem; line-height: 1.55; text-overflow: ellipsis; white-space: nowrap; }
.ab-work .go, .go { font: 600 .85rem/1.3 var(--f-head); color: var(--ink); white-space: nowrap; }
.row.tp.is-series .t { font-weight: 700; }
.shead { display: grid; grid-template-columns: 6.25rem minmax(0, 1fr) auto; column-gap: 14px; align-items: baseline; padding: .9rem .4rem .55rem; border-bottom: 1px solid #999; }
.shead .acts a { margin-block: -.9rem; }
.sname { font: 700 1.02rem/1.4 var(--f-head); }
.acts { display: flex; gap: 0 1rem; margin: 0; font-size: .85rem; }
summary.row { cursor: pointer; list-style: none; }
summary.row::-webkit-details-marker { display: none; }
summary.row .t { font-weight: 700; }
.chev { align-self: center; width: .45rem; height: .45rem; margin-right: .3rem; border-right: 2px solid var(--ink-3); border-bottom: 2px solid var(--ink-3); transform: rotate(-45deg); }
details[open] > summary .chev { transform: rotate(45deg); }
.fold { margin-left: 6.25rem; border-left: 1px solid var(--line); }
.fold .row.trk { grid-template-columns: 3rem minmax(0, 1fr) auto; }
.fold .acts { padding: .55rem .4rem; border-bottom: 1px solid var(--line); }
.fold .acts a { margin-block: -.6rem; }
@container (max-width: 600px) {
  .open-word { display: none; }
  .row, .row.tp { grid-template-columns: minmax(0, 1fr); row-gap: 2px; padding: .7rem .25rem; }
  .row .d { grid-column: 1; }
  .row.tp .end { display: none; }
  .row.trk { grid-template-columns: 2.75rem minmax(0, 1fr); }
  .row.trk .end { display: none; }
  .row.trk .d { grid-column: 2; }
  .row.ser { grid-template-columns: minmax(0, 1fr) auto; }
  .row.ser .meta { grid-column: 1 / -1; }
  .row.ser .chev { grid-row: 2; grid-column: 2; }
  .shead { grid-template-columns: minmax(0, 1fr); row-gap: 2px; }
  .shead .acts { margin-top: .35rem; }
  .shead .acts a { margin-block: -.4rem; }
  .fold { margin-left: .75rem; }
  .fold .row.trk { grid-template-columns: 2.75rem minmax(0, 1fr); }
}
`

// 브라우저에서 도는 공용 함수(행 문법: 메타 열 │ 제목 열 │ 끝 열)
const LIB = `
const W = window.WF, N = W.notes, Q = new URLSearchParams(location.search)
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c])
const ld = (n) => n.revised || n.created
const epN = (e) => (e === "서문" ? 0 : parseInt(e))
const byDate = (a, b) => ld(b).localeCompare(ld(a)) || a.title.localeCompare(b.title)
const fname = {}
for (const n of N) { const s = n.folder.split("/"); s.forEach((_, i) => (fname[s.slice(0, i + 1).join("/")] = n.path[i] ?? s[i])) }
const href = (n) => "#" + n.slug
const fhref = (f) => "folder.html?f=" + encodeURIComponent(f)
const desc = (n) => (n.desc ? '<span class="d">' + esc(n.desc) + "</span>" : "")
const noteRow = (n) => '<li><a class="row" href="' + href(n) + '"><time class="meta">' + ld(n) + '</time><span class="t">' + esc(n.title) + "</span>" + desc(n) + "</a></li>"
const trackRow = (n) => '<li><a class="row trk" href="' + href(n) + '"><span class="no">' + n.ep + '</span><span class="t">' + esc(n.title) + '</span><time class="meta end">' + ld(n) + "</time>" + desc(n) + "</a></li>"
const seriesOf = (s) => N.filter((n) => n.series === s).sort((a, b) => epN(a.ep) - epN(b.ep))
const acts = (eps) => '<p class="acts"><a href="' + href(eps[0]) + '">' + eps[0].ep + '부터 읽기 →</a><a href="#">로드맵</a></p>'
// 시리즈 편은 그 시리즈가 처음 나오는 자리에 편 순으로 모은다. 시리즈뿐이면 펼친 그룹, 섞이면 접힌 행.
function rows(list, wf) {
  list = [...list].sort(byDate)
  const only = list.length && list.every((n) => n.series && n.series === list[0].series)
  if (only) {
    const eps = list.sort((a, b) => epN(a.ep) - epN(b.ep))
    return '<div data-wf="' + (wf || "L-04 시리즈 펼친 그룹") + '"><div class="shead"><span class="meta">시리즈 · ' + eps.length + '편</span><span class="sname">' + esc(eps[0].series) + "</span>" + acts(eps) + '</div><ul class="rows">' + eps.map(trackRow).join("") + "</ul></div>"
  }
  const done = new Set(), out = []
  for (const n of list) {
    if (!n.series) { out.push(noteRow(n)); continue }
    if (done.has(n.series)) continue
    done.add(n.series)
    const eps = list.filter((x) => x.series === n.series).sort((a, b) => epN(a.ep) - epN(b.ep))
    out.push('<li data-wf="L-04 시리즈 접힌 행"><details><summary class="row ser"><span class="meta">시리즈 · ' + eps.length + '편</span><span class="t">' + esc(n.series) + '</span><span class="chev"></span></summary><div class="fold"><ul class="rows">' + eps.map(trackRow).join("") + "</ul>" + acts(eps) + "</div></details></li>")
  }
  return '<ul class="rows">' + out.join("") + "</ul>"
}
const chips = (items, wf) => '<nav class="chips" data-wf="' + wf + '" aria-label="바로가기"><ul>' + items.map(([id, l, c]) => '<li><a href="#' + id + '">' + esc(l) + "<span>" + c + "</span></a></li>").join("") + "</ul></nav>"
const label = (tag, id, name, count, open, word) => '<div class="lab' + (tag === "h3" ? " is-sub" : "") + '"><' + tag + ' id="' + id + '">' + esc(name) + "</" + tag + '><span class="cnt">' + count + "</span>" + (open ? '<a class="open" href="' + open + '"><span class="open-word">' + word + '</span>열기 →</a>' : "") + "</div>"
const main = document.getElementById("main")
`

const PAGES = {
  topics: { tab: "topics", title: "Topics", js: `
const topics = Object.entries(W.topics).map(([k, name]) => ({ k, name, notes: N.filter((n) => n.topic === k) })).sort((a, b) => b.notes.length - a.notes.length)
const lvl1 = new Set(N.map((n) => n.folder.split("/").slice(0, 2).join("/")).filter((f) => f.includes("/")))
let h = '<div class="lw"><h1 data-wf="L-01 제목">Topics</h1><p class="l-meta" data-wf="L-01 메타">' + N.length + " notes · " + topics.length + " topics · " + lvl1.size + " folders · " + Object.keys(W.series).length + " series</p>"
h += chips(topics.map((t) => ["topic-" + t.k, t.name, t.notes.length]), "L-03 점프 칩")
for (const t of topics) {
  h += '<section class="sec" data-wf="L-01 ' + t.name + '">' + label("h2", "topic-" + t.k, t.name, t.notes.length + " notes", fhref(t.k), "주제") + '<ul class="rows">'
  for (const s of [...new Set(t.notes.map((n) => n.series).filter(Boolean))]) {
    const eps = seriesOf(s), f = eps[0]
    h += '<li data-wf="L-02 시리즈 행"><a class="row tp is-series" href="' + href(f) + '"><span class="meta">시리즈 · ' + eps.length + '편</span><span class="t">' + esc(s) + '</span><span class="go end">' + f.ep + '부터 →</span><span class="d">[시리즈 소개 한 줄(설정)]</span></a></li>'
  }
  const subs = [...new Set(t.notes.map((n) => n.folder.split("/").slice(0, 2).join("/")).filter((f) => f.includes("/")))]
  const info = subs.map((f) => ({ f, list: t.notes.filter((n) => n.folder === f || n.folder.startsWith(f + "/")).sort(byDate) })).sort((a, b) => b.list.length - a.list.length)
  for (const { f, list } of info) {
    const kids = [...new Set(list.map((n) => n.folder.split("/").slice(0, 3).join("/")).filter((x) => x.split("/").length === 3))].map((x) => fname[x])
    const d = kids.length ? kids.join(" · ") : list.slice(0, 2).map((n) => n.title).join(" · ")
    h += '<li data-wf="L-01 폴더 행"><a class="row tp" href="' + fhref(f) + '"><span class="meta">' + list.length + ' notes</span><span class="t">' + esc(fname[f]) + '</span><time class="meta end">' + ld(list[0]) + '</time><span class="d">' + esc(d) + "</span></a></li>"
  }
  h += t.notes.filter((n) => n.folder === t.k).sort(byDate).map(noteRow).join("") + "</ul></section>"
}
main.innerHTML = h + "</div>"` },

  folder: { tab: "topics", title: "폴더", js: `
const F = Q.get("f") || "programming"
const all = N.filter((n) => n.folder === F || n.folder.startsWith(F + "/"))
const seg = F.split("/"), kids = [...new Set(all.filter((n) => n.folder !== F).map((n) => F + "/" + n.folder.slice(F.length + 1).split("/")[0]))].sort((a, b) => fname[a].localeCompare(fname[b]))
const crumbs = ['<a href="topics.html">Topics</a>'].concat(seg.slice(0, -1).map((_, i) => '<a href="' + fhref(seg.slice(0, i + 1).join("/")) + '">' + esc(fname[seg.slice(0, i + 1).join("/")]) + "</a>")).join(" / ")
let h = '<div class="lw"><p class="crumb" data-wf="breadcrumb">' + crumbs + '</p><h1 data-wf="L-04 제목">' + esc(fname[F] || F) + '</h1><p class="l-meta" data-wf="L-04 메타">' + all.length + " notes" + (kids.length ? " · " + kids.length + " sections" : "") + "</p>"
if (kids.length >= 2) h += chips(kids.map((k) => ["folder-" + k.replaceAll("/", "-"), fname[k], all.filter((n) => n.folder === k || n.folder.startsWith(k + "/")).length]), "L-03 점프 칩")
const direct = all.filter((n) => n.folder === F)
if (direct.length) h += '<div class="sec" data-wf="L-04 직속 노트">' + rows(direct).replace('<ul class="rows">', '<ul class="rows root">') + "</div>"
for (const k of kids) {
  const under = all.filter((n) => n.folder === k || n.folder.startsWith(k + "/"))
  h += '<section class="sec" data-wf="L-04 ' + fname[k] + '">' + label("h2", "folder-" + k.replaceAll("/", "-"), fname[k], under.length, fhref(k), "폴더")
  const own = under.filter((n) => n.folder === k)
  if (own.length) h += rows(own)
  for (const d of [...new Set(under.filter((n) => n.folder !== k).map((n) => n.folder))].sort()) {
    const ds = d.split("/"), name = ds.slice(k.split("/").length).map((_, i) => fname[ds.slice(0, k.split("/").length + i + 1).join("/")]).join(" / ")
    const list = under.filter((n) => n.folder === d)
    h += '<div class="sub">' + label("h3", "folder-" + d.replaceAll("/", "-"), name, list.length, fhref(d), "폴더") + rows(list) + "</div>"
  }
  h += "</section>"
}
document.title = fname[F] || F
main.innerHTML = h + "</div>"` },

  archive: { tab: "archive", title: "Archive", css: `
.ar-year { margin-top: 2.5rem; }
.ar-year h2 { margin: 0 0 .6rem; font: 700 .95rem/1.35 var(--f-mono); color: var(--ink-3); scroll-margin-top: 1.5rem; }
.ar-year h2 small { margin-left: .5rem; font-size: .72rem; font-weight: 400; }
.ar-rows { display: flex; flex-direction: column; }
/* 고침: min-height 44, minmax(0,1fr)+overflow-wrap — 390에서 41px 행과 9px 넘침이 있었다 */
.ar-row { display: grid; grid-template-columns: 6rem minmax(0, 1fr) auto; align-items: baseline; gap: 14px; min-height: 44px; padding: .6rem .3rem; border-bottom: 1px solid var(--line); text-decoration: none; line-height: 1.6; }
.ar-row:nth-child(even) { background: rgba(0,0,0,.035); }
.ar-row:hover { background: rgba(0,0,0,.1); }
.ar-pop .ar-row { grid-template-columns: 1.6rem minmax(0, 1fr) auto; }
.ar-date, .ar-rank { font: .72rem/1.3 var(--f-mono); font-variant-numeric: tabular-nums; color: var(--ink-3); }
.ar-title { font: 620 .92rem/1.4 var(--f-head); color: var(--ink); word-break: keep-all; overflow-wrap: anywhere; }
.ar-rev { margin-left: .5rem; font: 400 .7rem var(--f-mono); color: var(--ink-3); white-space: nowrap; }
.ar-cat { font: .7rem/1.3 var(--f-mono); color: var(--ink-3); white-space: nowrap; }
@media (max-width: 600px) { .ar-row { grid-template-columns: 6rem minmax(0, 1fr); } .ar-row .ar-cat { display: none; } .ar-pop .ar-row { grid-template-columns: 1.6rem minmax(0, 1fr) auto; } .ar-pop .ar-row .ar-cat { display: inline; } }
`, js: `
const years = [...new Set(N.map((n) => n.created.slice(0, 4)))].sort().reverse()
let h = '<div class="lw"><h1 data-wf="L-05 제목">Archive</h1><p class="l-meta" data-wf="L-05 메타">' + N.length + " notes · " + years.length + " years</p>"
h += chips(years.map((y) => ["y" + y, y, N.filter((n) => n.created.startsWith(y)).length]), "L-05 연도 칩")
// 인기 글 자리: 실제는 /api/stats에서 받는다. 제목은 백링크 많은 순으로 빌린 견본, 숫자는 가짜.
const pop = [...N].sort((a, b) => b.backlinks - a.backlinks).slice(0, 5)
h += '<section class="ar-year ar-pop" data-wf="L-06 Popular 5(견본)"><h2>Popular<small>last 30 days</small></h2><div class="ar-rows">' + pop.map((n, i) => '<a class="ar-row" href="' + href(n) + '"><span class="ar-rank">0' + (i + 1) + '</span><span class="ar-title">' + esc(n.title) + '</span><span class="ar-cat">' + (40 - i * 7) + "</span></a>").join("") + "</div></section>"
for (const y of years) {
  const list = N.filter((n) => n.created.startsWith(y)).sort((a, b) => b.created.localeCompare(a.created))
  h += '<section class="ar-year" data-wf="L-05 ' + y + '"><h2 id="y' + y + '">' + y + '</h2><div class="ar-rows">' + list.map((n) => '<a class="ar-row" href="' + href(n) + '"><time class="ar-date">' + n.created + '</time><span class="ar-title">' + esc(n.title) + (n.revised ? '<span class="ar-rev">Revised ' + n.revised + "</span>" : "") + '</span><span class="ar-cat">' + esc(W.topics[n.topic]) + "</span></a>").join("") + "</div></section>"
}
main.innerHTML = h + "</div>"` },

  tag: { tab: "none", title: "태그", js: `
const T = Q.get("t") || "postgresql"
const list = N.filter((n) => n.tags.includes("#" + T)).sort(byDate)
let h = '<div class="lw"><p class="crumb" data-wf="breadcrumb"><a href="#">Tags</a></p><h1 data-wf="L-07 제목">' + esc(T) + '</h1><p class="l-meta" data-wf="L-07 메타">' + list.length + " notes</p>"
h += '<ul class="rows root" data-wf="L-07 행">' + list.map((n) => (n.series ? trackRow(n) : noteRow(n))).join("") + "</ul>"
document.title = T
main.innerHTML = h + "</div>"` },

  about: { tab: "about", title: "About", css: `
.ab-lead { margin: .75rem 0 0; font-size: 1.05rem; line-height: 1.7; color: var(--ink-2); }
.ab-p { margin: 1.25rem 0 0; }
.ab-h { margin: 3rem 0 0; }
.ab-h h2 { font-size: 1.15rem; }
.ab-work { display: grid; grid-template-columns: minmax(0, 1fr) auto; column-gap: 14px; align-items: baseline; min-height: 44px; padding: .6rem .4rem; border-bottom: 1px solid var(--line); text-decoration: none; line-height: 1.6; }
.ab-work:nth-child(even) { background: rgba(0,0,0,.035); }
.ab-work .d { grid-column: 1 / -1; }
.ab-contact { display: flex; gap: 1.5rem; margin: 1rem 0 0; padding: 0; list-style: none; }
.ab-contact a { display: inline-flex; align-items: center; min-height: 44px; font: 600 .95rem var(--f-head); }
`, js: `
// 원고가 없다: 문단은 줄 수만큼의 상자(본문 17px × 1.8 = 30.6px/줄), 작업물은 자리 문구.
const para = (lines, wf) => '<div class="wf-box ab-p" data-wf="' + wf + '" style="height:' + Math.round(lines * 30.6) + 'px">문단 · 약 ' + lines * 38 + '자(' + lines + '줄 @672)</div>'
const works = [["작업물 이름 1", "한 줄 설명 — 무엇을 만들었고 무엇을 썼나"], ["작업물 이름 2", "한 줄 설명"], ["작업물 이름 3", "한 줄 설명"], ["작업물 이름 4", "한 줄 설명"]]
let h = '<div class="lw narrow"><h1 data-wf="A-01 이름">Haejun Hyun</h1><p class="ab-lead" data-wf="A-01 한 문장">[한 문장: 무엇을 하는 사람인가 — 원고 필요]</p>'
h += para(4, "A-01 문단 1") + para(3, "A-01 문단 2") + para(2, "A-01 문단 3")
h += '<div class="ab-h lab"><h2>Work</h2><span class="cnt">' + works.length + '</span></div><div data-wf="A-02 작업물">' + works.map(([t, d]) => '<a class="ab-work" href="#"><span class="t">' + t + '</span><span class="go">열기 →</span><span class="d">' + d + "</span></a>").join("") + "</div>"
h += '<div class="ab-h lab"><h2>Contact</h2></div><ul class="ab-contact" data-wf="A-03 연락처"><li><a href="#">GitHub →</a></li><li><a href="#">LinkedIn →</a></li></ul>'
main.innerHTML = h + "</div>"` },

  404: { tab: "none", title: "404", css: `
.nf p { margin: 1rem 0 0; }
.nf a.home { display: inline-flex; align-items: center; min-height: 44px; margin-top: .5rem; }
`, js: `
main.innerHTML = '<div class="lw narrow nf" data-wf="G-09 404 본문"><h1>404</h1><p>Either this page is private or doesn\\'t exist.</p><a class="home" href="/">Return to Homepage</a></div>'` },
}

for (const [name, p] of Object.entries(PAGES)) {
  const html = `<!doctype html>
<!-- 생성물: lists-gen.mjs -->
<meta charset=utf-8>
<title>${p.title}</title>
<link rel=stylesheet href="kit/wf.css">
<style>${CSS}${p.css || ""}</style>
<body data-tab="${p.tab}">
<main class="page" id="main"></main>
<script src="kit/data.js"></script>
<script>
${LIB}${p.js}
</script>
<script src="kit/shell.js"></script>
`
  writeFileSync(new URL(name + ".html", OUT), html)
}
console.log("ok")
