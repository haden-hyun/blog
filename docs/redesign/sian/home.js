// home 시안 — apply()는 SPA 이동마다 불린다
await import("/__wf/kit/data.js") // window.WF: 노트 99편(작성일·시리즈 포함)

const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`)
const el = (html) => { const t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstChild }

export function apply() {
  if (document.body.dataset.slug !== "index") return
  const hero = document.querySelector(".home-hero")
  if (!hero || hero.dataset.sian) return // 이미 바꾼 DOM(같은 페이지에서 재호출)
  hero.dataset.sian = "1"
  const { notes, topics } = window.WF

  // H-01·H-02: 이름 · 소개 · About → 한 줄. H-07: 방문 수 줄은 CSS로 숨긴다
  const author = hero.querySelector(".hero-author"), desc = hero.querySelector(".hero-description")
  author.replaceWith(el(`<p class="hero-intro"><b>${esc(author.textContent)}</b> — ${esc(desc.textContent)} <a href="./about">About →</a></p>`))
  desc.remove()

  // H-04 + H-05: 8 : 4 격자. 색인은 지금 topic-grid 섹션을 고쳐 쓴다
  const feat = document.querySelector(".featured-section"), idx = document.querySelector(".topic-grid-section")
  const grid = el(`<div class="sian-home-grid"></div>`)
  feat.before(grid)
  grid.append(feat, idx)
  const label = idx.querySelector(".topic-grid-label")
  label.textContent = "Index"
  label.append(el(`<span class="featured-label-sub">${notes.length} notes · ${Object.keys(topics).length} topics</span>`))
  const bySeries = {}
  for (const n of notes) if (n.series) (bySeries[n.series] ??= []).push(n)
  // 시리즈 링크는 편들이 놓인 폴더(폴더 페이지가 편 순서로 보여 준다)
  const series = Object.entries(bySeries).sort((a, b) => b[1].length - a[1].length).slice(0, 4)
  idx.append(el(`<p class="sian-idx-sub">Series</p>`), el(`<ul class="topic-index sian-series">${series.map(([name, ns]) =>
    `<li><a class="topic-entry" href="./${esc(ns[0].folder)}/"><span class="topic-entry-name">${esc(name)}</span><span class="topic-entry-leader" aria-hidden="true"></span><span class="topic-entry-count">${ns.length}편</span></a></li>`).join("")}</ul>`))

  // H-06: 작성일 순 6행. 같은 날·같은 2단계 폴더 3편 이상은 한 줄로 묶는다(와이어 home.html과 같은 규칙)
  const sorted = [...notes].sort((a, b) => b.created.localeCompare(a.created))
  const groups = []
  for (const n of sorted) {
    const k = n.created + "|" + n.folder.split("/").slice(0, 2).join("/"), g = groups.find((x) => x.k === k)
    g ? g.items.push(n) : groups.push({ k, items: [n] })
  }
  const epNo = (n) => parseInt(n.ep) || 0
  const rows = groups.flatMap((g) => (g.items.length < 3 ? g.items.map((n) => ({ n })) : [{ g: g.items }])).slice(0, 6).map(({ n, g }) => {
    if (!g) return { href: n.slug, date: n.created, topic: n.topic, title: n.title, sub: n.desc }
    const f = g[0], ser = g.every((x) => x.series === f.series) && f.series
    const first = [...g].sort((a, b) => epNo(a) - epNo(b))[0]
    return {
      href: f.folder + "/", date: f.created, topic: f.topic,
      title: ser || `${f.path[1] ?? topics[f.topic]} · ${g.length} notes`,
      sub: ser ? `시리즈 · ${g.length}편 — ${epNo(first)}편 ${first.title}부터` : g.slice(0, 2).map((x) => x.title).join(", ") + ` +${g.length - 2} more`,
    }
  })
  document.querySelector(".recent-rows").innerHTML = rows.map((r) =>
    `<a class="recent-row" href="./${esc(r.href)}"><span class="recent-date">${r.date} · ${esc(topics[r.topic])}</span><span class="recent-title">${esc(r.title)}</span><span class="recent-sub">${esc(r.sub)}</span></a>`).join("")
}
