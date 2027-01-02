// SPA 라우터는 해시 이동만 하고 포커스를 옮기지 않는다 — 클릭에서 직접 옮긴다.
document.addEventListener("nav", () => {
  const link = document.querySelector<HTMLAnchorElement>(".skip-link")
  if (!link) return
  const onClick = (e: MouseEvent) => {
    const target = document.getElementById("main") ?? document.querySelector<HTMLElement>("#quartz-body > .center")
    if (!target) return
    e.preventDefault()
    if (!target.hasAttribute("tabindex")) target.tabIndex = -1
    target.focus()
  }
  link.addEventListener("click", onClick)
  window.addCleanup(() => link.removeEventListener("click", onClick))
})

// 인쇄는 라이트 색으로 — 테마 속성만 잠깐 바꾼다(localStorage는 그대로, themechange는 anim 캔버스 다시 그리기).
let themeBeforePrint: string | null = null
function applyTheme(theme: string) {
  document.documentElement.setAttribute("saved-theme", theme)
  document.dispatchEvent(new CustomEvent("themechange", { detail: { theme: theme as "light" | "dark" } }))
}
window.addEventListener("beforeprint", () => {
  if (document.documentElement.getAttribute("saved-theme") !== "dark") return
  themeBeforePrint = "dark"
  applyTheme("light")
})
window.addEventListener("afterprint", () => {
  if (themeBeforePrint) applyTheme(themeBeforePrint)
  themeBeforePrint = null
})
