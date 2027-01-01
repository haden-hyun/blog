// 접힌 목차의 그래프 칩 — 확대 칩은 topic-graph의 확대 창을 대신 누른다.
// 주의: 바깥 클릭이면 닫는 업스트림 전역 그래프 리스너가 칩 클릭을 받아 바로 닫지 않게 stopPropagation한다.
document.addEventListener("nav", () => {
  const box = document.querySelector<HTMLElement>(".note-contents")
  if (!box) return
  const expand = document.querySelector<HTMLButtonElement>(".topic-graph .topic-graph-expand")
  if (!expand) {
    box.querySelector(".note-contents-graph")?.remove()
    return
  }
  for (const chip of box.querySelectorAll<HTMLButtonElement>("[data-proxy]")) {
    const onClick = (e: MouseEvent) => {
      e.stopPropagation()
      document.querySelector<HTMLButtonElement>(`.topic-graph ${chip.dataset.proxy}`)?.click()
    }
    chip.addEventListener("click", onClick)
    window.addCleanup(() => chip.removeEventListener("click", onClick))
  }
})
