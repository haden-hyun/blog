// 전후 비교: 같은 화면을 두 iframe에 열고 오른쪽에만 제안 CSS를 덧입힌다. 상태는 주소 쿼리에 남는다
const f = document.getElementById("f"), B = document.getElementById("before"), A = document.getElementById("after")
const ALL = ["r1-logo", "r2-headings", "r3-labels", "r4-dark-warm", "r5-hero-band"]
const q = new URLSearchParams(location.search)
for (const [k, v] of q) { const el = f.elements[k]; if (el) el.value = v }
const st = () => Object.fromEntries(new FormData(f))
const inject = (fr) => {
  const d = fr.contentDocument; if (!d) return
  const s = st(), want = s.p === "all" ? ALL : [s.p]
  for (const l of d.querySelectorAll("link[data-review]")) if (!want.includes(l.dataset.review)) l.remove()
  for (const p of want) if (!d.querySelector(`link[data-review="${p}"]`)) {
    const l = d.createElement("link"); l.rel = "stylesheet"; l.href = `/__sian/review/${p}.css`; l.dataset.review = p
    l.onload = () => theme(fr) // 색소폰은 themechange 때 색을 다시 읽는다
    d.head.append(l)
  }
}
const theme = (fr) => {
  const d = fr.contentDocument; if (!d) return
  const t = st().t
  d.documentElement.setAttribute("saved-theme", t)
  d.dispatchEvent(new CustomEvent("themechange", { detail: { theme: t } }))
}
const fit = () => {
  const v = st().v
  document.getElementById("fb").hidden = v === "after"
  document.getElementById("fa").hidden = v === "before"
  for (const fr of [B, A]) {
    const box = fr.parentElement, w = box.clientWidth, k = v === "both" ? Math.min(1, w / 1440) : 1
    fr.style.transform = `scale(${k})`; box.style.height = 900 * k + "px"
    if (v !== "both") box.style.overflowX = "auto"
  }
}
let url
const load = () => {
  const s = st()
  history.replaceState(null, "", "?" + new URLSearchParams(s))
  localStorage.setItem("theme", s.t)
  if (url !== s.u) { url = s.u; B.src = s.u; A.src = s.u }
  else { theme(B); theme(A); inject(A) }
  fit()
}
B.onload = () => { theme(B) }
A.onload = () => {
  theme(A); inject(A)
  A.contentDocument.addEventListener("nav", () => inject(A)) // SPA 이동 뒤 머리가 바뀌어도 다시 단다
}
f.addEventListener("change", load)
addEventListener("resize", fit)
load()
