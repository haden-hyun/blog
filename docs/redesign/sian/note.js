// note 시안 — apply()는 SPA 이동마다 불린다. 각 조각은 "이미 했으면 건너뛰기"라 여러 번 불려도 같다.
// 규격: docs/redesign/04-note.md. 데이터·이어 읽기 규칙은 와이어(/__wf/kit/data.js, note.html의 moreIn)를 그대로 쓴다.
const MIN_TOC = 3 // 항목이 이 수 이하면 목차를 그리지 않는다(N-05·N-06)
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c])

let dataP
const data = () =>
  (dataP ??= Promise.all([fetch("/__wf/kit/data.js").then((r) => r.text()), fetch("/__wf/note.html").then((r) => r.text())]).then(([d, h]) => ({
    notes: new Function("window", d + ";return window.WF")({}).notes,
    moreIn: new Function(h.match(/<script id="more-in">([\s\S]*?)<\/script>/)[1] + ";return moreIn")(),
  })))

export function apply() {
  const qb = document.querySelector("#quartz-body")
  const center = qb?.querySelector(".center")
  if (!center?.querySelector(".note-specs")) return
  const slug = document.body.dataset.slug
  const right = qb.querySelector(".sidebar.right")
  const tocLinks = [...(right?.querySelectorAll(".toc-content a") ?? [])]
  const hasToc = tocLinks.length > MIN_TOC
  qb.classList.toggle("sian-notoc", !hasToc)

  // G-06 본문 건너뛰기 — 첫 Tab
  const article = center.querySelector("article")
  if (article && !document.querySelector(".sian-skip")) {
    article.id ||= "sian-main"
    article.tabIndex = -1
    qb.insertAdjacentHTML("beforebegin", `<a class="sian-skip" href="#${article.id}">Skip to content</a>`)
    // SPA 라우터가 해시 이동만 하고 포커스는 옮기지 않아 직접 옮긴다
    document.querySelector(".sian-skip").addEventListener("click", (e) => { e.preventDefault(); document.querySelector(".center article")?.focus() })
  }

  // N-08 GRAPH 머리를 우측 목차 아래로. 작은 판은 CSS가 숨기고 확대·⌘G 버튼만 남는다
  const tg = qb.querySelector(".topic-graph")
  if (tg && right && !right.contains(tg)) {
    right.insertBefore(tg.closest(".desktop-only") ?? tg, right.querySelector(":scope > .graph"))
    // 섬 높이가 바뀌었으니 TOC 접기·GRAPH 넘침 판정을 다시 돌린다
    requestAnimationFrame(() => dispatchEvent(new Event("resize")))
  }

  // N-06 접힌 목차(1200 이하) + T의 그래프 버튼
  if (hasToc && !center.querySelector(".sian-contents")) {
    const items = tocLinks.map((a) => `<li class="${esc(a.parentElement.className)}"><a href="${esc(a.getAttribute("href"))}">${esc(a.textContent)}</a></li>`).join("")
    const ex = tg?.querySelector(".topic-graph-expand")
    const btns = tg ? `<span class="sian-contents-graph"><button type="button" class="topic-graph-btn" data-proxy=".topic-graph-expand" aria-label="Expand graph" aria-haspopup="dialog">${ex?.innerHTML ?? "⤢"}</button><button type="button" class="topic-graph-btn" data-proxy=".topic-graph-global" aria-label="Global Graph">⌘G</button></span>` : ""
    center.querySelector(".page-header").insertAdjacentHTML("afterend", `<div class="sian-contents"><details><summary>Contents <span class="sian-count">(${tocLinks.length})</span></summary><ol>${items}</ol></details>${btns}</div>`)
    for (const b of center.querySelectorAll(".sian-contents [data-proxy]")) b.addEventListener("click", (e) => {
      // 주의: 바깥 클릭이면 닫는 업스트림 전역 그래프 리스너가 이 클릭을 받지 않게 막는다
      e.stopPropagation()
      qb.querySelector(`.topic-graph ${b.dataset.proxy}`)?.click()
    })
  }

  // N-03 조회 수 0이면 숨김(실패 시 숨김은 플러그인이 이미 한다)
  const readers = center.querySelector(".note-specs-readers")
  if (readers && !readers.dataset.sian) {
    readers.dataset.sian = "1"
    // 주의: hidden을 다시 쓰면 그 자체가 변경 기록이라 관찰을 먼저 끊는다
    const mo = new MutationObserver(() => chk())
    const chk = () => { if (readers.classList.contains("ready") && /^0 views?$/.test(readers.textContent.trim())) { mo.disconnect(); readers.hidden = true } }
    chk()
    if (!readers.hidden) mo.observe(readers, { attributes: true, childList: true, subtree: true, characterData: true })
  }

  const foot = center.querySelector(".page-footer")
  if (!foot) return
  // N-12 글쓴이 한 줄 — 댓글 앞
  if (!foot.querySelector(".sian-author"))
    (foot.querySelector(".giscus") ?? null)?.insertAdjacentHTML("beforebegin", `<p class="sian-author"><b>Haejun Hyun</b> — 여러 가지 데이터를 다루다 궁금해진 것들을 적어 둡니다. <a class="sian-about-link" href="/about">About →</a></p>`)

  // N-10 이어 읽기 — 시리즈 페이저 다음, Backlinks 앞
  if (foot.querySelector(".sian-more")) return
  data().then(({ notes, moreIn }) => {
    if (document.body.dataset.slug !== slug || foot.querySelector(".sian-more") || !foot.isConnected) return
    const note = notes.find((n) => n.slug === slug)
    if (!note) return
    const back = new Set([...foot.querySelectorAll(".backlinks a")].map((a) => decodeURIComponent(new URL(a.href).pathname).slice(1)))
    const mi = moreIn(note, notes.filter((n) => n === note || !back.has(n.slug)))
    if (!mi) return
    const total = notes.filter((n) => (n.folder + "/").startsWith(mi.label + "/")).length
    const depth = mi.label.split("/").length
    const rows = mi.picks.map((p) => `<li><a href="/${esc(p.slug)}"><span class="sian-more-title">${esc(p.title)}</span>${p.desc ? `<span class="sian-more-desc">${esc(p.desc)}</span>` : ""}</a>${p.folder !== note.folder && p.path.length > depth ? `<span class="sian-more-path">${esc(p.path.slice(depth).join(" › "))}</span>` : ""}</li>`).join("")
    const html = `<section class="sian-more" aria-labelledby="sian-more-h"><h3 id="sian-more-h">More in ${esc(mi.labelName)}</h3><a class="sian-more-all" href="/${esc(mi.label)}/">All ${total} notes →</a><ol>${rows}</ol></section>`
    const anchor = foot.querySelector(".series-pager")
    anchor ? anchor.insertAdjacentHTML("afterend", html) : (foot.querySelector(".backlinks, .sian-author, .giscus") ?? foot.lastElementChild).insertAdjacentHTML("beforebegin", html)
  })
}
