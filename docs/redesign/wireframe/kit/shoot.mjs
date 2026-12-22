// 와이어프레임 촬영·검사. 사용: node shoot.mjs <html 경로> <출력 접두사> [폭x높이 ...]
// 폭마다 첫 화면·전체 스크린샷과 [data-wf] 요소의 위치(json)를 남기고, 가로 넘침·[data-wf] 형제 겹침을 출력한다.
import { writeFileSync } from "node:fs"
import { resolve } from "node:path"
import { pathToFileURL } from "node:url"
import { launch } from "./cdp.mjs"
const [file, prefix, ...sizes] = process.argv.slice(2)
const list = (sizes.length ? sizes : ["1440x900", "1280x720", "820x1180", "390x844"]).map((s) => s.split("x").map(Number))
const b = await launch()
const out = {}
try {
  for (const [w, h] of list) {
    await b.size(w, h)
    const [path, query] = file.split("?")
    await b.open(pathToFileURL(resolve(path)).href + (query ? "?" + query : ""), "light", 800)
    const r = await b.ev(`(() => {
      const box = (e) => { const r = e.getBoundingClientRect(); return [Math.round(r.x), Math.round(r.y + scrollY), Math.round(r.width), Math.round(r.height)] }
      const els = [...document.querySelectorAll("[data-wf]")].filter((e) => e.getClientRects().length)
      const issues = []
      if (document.documentElement.scrollWidth > innerWidth) issues.push("가로 넘침 " + document.documentElement.scrollWidth)
      for (const e of els) { const [x, , ww] = box(e); if (x < 0 || x + ww > innerWidth) issues.push("화면 밖 " + e.dataset.wf + " " + x + "+" + ww) }
      for (const e of els) for (const f of els) if (e !== f && e.parentElement === f.parentElement && e.compareDocumentPosition(f) & 4) {
        const a = e.getBoundingClientRect(), c = f.getBoundingClientRect()
        if (a.width && c.width && a.left < c.right - 1 && c.left < a.right - 1 && a.top < c.bottom - 1 && c.top < a.bottom - 1) issues.push("겹침 " + e.dataset.wf + " / " + f.dataset.wf)
      }
      return { height: document.documentElement.scrollHeight, rects: Object.fromEntries(els.map((e) => [e.dataset.wf, box(e)])), issues }
    })()`)
    out[`${w}x${h}`] = r
    await b.shot(`${prefix}-${w}.jpg`)
    await b.shot(`${prefix}-${w}-full.jpg`, true)
    console.log(`${w}x${h} 높이 ${r.height} 문제 ${r.issues.length ? r.issues.join(" | ") : "없음"}${b.errs.length ? " 콘솔 " + b.errs.join(" | ") : ""}`)
  }
} finally { await b.close() }
writeFileSync(`${prefix}.json`, JSON.stringify(out, null, 1))
