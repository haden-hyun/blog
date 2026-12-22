// 시각 결정 시안 — apply()는 SPA 이동마다 불린다. 이미 바꾼 DOM은 다시 바꾸지 않는다.
// D-4: Topics 섹션 이름(h2)을 그 주제 폴더 링크로. 옆의 `주제 열기 →`(.tp-open)는 visual.css가 숨긴다
export function apply() {
  for (const lab of document.querySelectorAll(".topics-index .tp-label")) {
    const h = lab.querySelector("h2"), open = lab.querySelector(".tp-open")
    if (!h || !open || h.querySelector("a")) continue
    const a = document.createElement("a")
    a.href = open.getAttribute("href")
    a.dataset.noPopover = "true"
    a.append(...h.childNodes)
    h.append(a)
  }
}
