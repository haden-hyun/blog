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
