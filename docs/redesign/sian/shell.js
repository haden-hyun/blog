// 전역 시안 — apply()는 SPA 이동마다 불린다. 이미 바꾼 DOM은 다시 바꾸지 않는다.
// D4: About 원고가 준비되면 true — 그 전에는 About 탭과 `About →` 링크(.sian-about-link, shell.css)를 숨긴다
const ABOUT_READY = false
const LINKS = [["GitHub", "https://github.com/haden-hyun"], ["LinkedIn", "https://www.linkedin.com/in/haejun-hyun-332b76243/"]]
export function apply() {
  // G-02: Home 링크의 상대 경로를 기준으로 About 탭을 붙인다(D4 — 원고가 생기기 전까지 /about은 404)
  const nav = document.querySelector(".global-nav")
  const home = nav?.querySelector(".global-nav-link")
  if (ABOUT_READY && nav && home && !nav.querySelector(".sian-about")) {
    const root = home.getAttribute("href").replace(/\/?$/, "/")
    nav.insertAdjacentHTML("beforeend", `<a class="global-nav-link sian-about" href="${root}about">About</a>`)
  }
  // G-07·G-08: 상단 바 아이콘 대신 푸터 — 위 줄(레이블 이름 · 링크), 아래 줄(저작권 · 제작)
  const fine = document.querySelector(".site-footer .sf-fine")
  if (fine && !fine.closest(".site-footer").querySelector(".sf-top")) {
    const root = (home?.getAttribute("href") ?? "./").replace(/\/?$/, "/")
    const brand = document.querySelector(".page-title a")?.textContent?.trim() ?? ""
    const [copy, built] = [...fine.querySelectorAll(":scope > span")].map((e) => e.textContent.trim())
    const items = [...LINKS, ["RSS", root + "index.xml"]].map(([l, h]) => `<li><a href="${h}"${h.startsWith("http") ? ' rel="noopener" class="sf-ext"' : ""}>${l}</a></li>`).join("")
    fine.closest(".site-footer").innerHTML = `<div class="sf-top"><a class="sf-brand" href="${root}">${brand}</a><ul class="sf-links sian-foot-links">${items}</ul></div><div class="sf-bottom"><span>${copy}</span><span>${(built ?? "").toLowerCase().replace(/^\w/, (c) => c.toUpperCase()).replace(/obsidian|quartz/g, (w) => w[0].toUpperCase() + w.slice(1))}</span></div>`
  }
  // G-06: 모든 화면의 첫 Tab — 본문 영역으로
  const center = document.querySelector(".center")
  if (center && !document.querySelector(".sian-skip")) {
    // 홈은 빈 원고 article을 숨기므로 보이는 것만 고른다
    const art = center.querySelector("article")
    const target = art && art.getClientRects().length ? art : center
    target.id ||= "sian-main"
    target.tabIndex = -1
    document.body.insertAdjacentHTML("afterbegin", `<a class="sian-skip" href="#${target.id}">Skip to content</a>`)
    document.querySelector(".sian-skip").addEventListener("click", (e) => { e.preventDefault(); document.getElementById(target.id)?.focus() })
  }
}
