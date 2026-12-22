// lists 시안 — apply()는 SPA 이동마다 불린다. 각 조각은 "이미 했으면 건너뛰기"라 여러 번 불려도 같다.
// 규격: docs/redesign/05-lists.md
const DEMO = () => new URLSearchParams(location.search).has("demo")

export function apply() {
  // L-02: 시리즈 소개 한 줄은 설정값(seriesTitles 옆)이다. 원고가 없어 ?demo일 때만 자리 문구를 넣는다
  if (DEMO()) for (const d of document.querySelectorAll(".topics-index .tp-row.is-series .tp-desc:not(.sian-demo)")) {
    d.textContent = "[시리즈 소개 한 줄 — 설정값 자리]"
    d.classList.add("sian-demo")
  }

  // L-05: Archive 연도 칩. Topics 칩(.tp-jump, L-03)과 같은 부품을 쓴다
  const sub = document.querySelector(".archive-page-content > .archive-page-sub")
  if (sub && !sub.parentElement.querySelector(".tp-jump")) {
    const years = [...sub.parentElement.querySelectorAll(".archive-page-year:not(.archive-page-popular)")].map((s) => {
      const h = s.querySelector("h2"), y = h.textContent.trim()
      h.id ||= "y" + y
      return `<li><a href="#${h.id}" data-no-popover="true">${y}<span class="tp-jump-count">${s.querySelectorAll(".archive-page-row").length}</span></a></li>`
    })
    sub.insertAdjacentHTML("afterend", `<div class="topics-index"><nav class="tp-jump" aria-label="연도 바로가기"><ul>${years.join("")}</ul></nav></div>`)
  }

  if (document.body.dataset.slug === "404") fix404()
}

// G-09: 빌드본 404에는 상단 바가 없다. 홈의 상단 바를 가져와 절대 주소로 바꿔 넣는다(404는 어느 깊이에서나 같은 HTML)
let topbarP
function fix404() {
  const qb = document.querySelector("#quartz-body")
  // shell.js의 푸터 RSS가 상대 주소라 깊은 주소에서 다시 404로 간다
  for (const a of document.querySelectorAll(".site-footer a[href]:not([href^='http']):not([href^='/'])")) a.setAttribute("href", abs(a.getAttribute("href")))
  if (!qb || qb.querySelector(":scope > .topbar")) return
  topbarP ??= fetch("/").then((r) => r.text()).then((h) => new DOMParser().parseFromString(h, "text/html").querySelector(".topbar"))
  topbarP.then((bar) => {
    if (!bar || qb.querySelector(":scope > .topbar") || document.body.dataset.slug !== "404") return
    bar = document.importNode(bar, true)
    for (const a of bar.querySelectorAll("a[href]")) if (!/^(https?:|\/|#)/.test(a.getAttribute("href"))) a.setAttribute("href", abs(a.getAttribute("href")))
    for (const a of bar.querySelectorAll(".global-nav-link.active")) { a.classList.remove("active"); a.removeAttribute("aria-current") }
    qb.prepend(bar)
    // 첫 nav가 이미 지났으면 검색·테마 버튼이 묶이도록 nav를 한 번 더 알린다(새 상단 바 말고는 묶일 요소가 없다)
    if (window.addCleanup) document.dispatchEvent(new CustomEvent("nav", { detail: { url: "404" } }))
  })
}
const abs = (h) => new URL(h, location.origin + "/").pathname
