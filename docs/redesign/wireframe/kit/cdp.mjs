// 헤드리스 Chrome 한 개를 띄워 CDP로 조작한다(임시 프로필, 집계·댓글 도메인 차단)
import { spawn } from "node:child_process"
import { mkdtempSync, rmSync, existsSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe"
export async function launch() {
  const port = 9300 + Math.floor(Math.random() * 600), prof = mkdtempSync(join(tmpdir(), "audit-cdp-"))
  const br = spawn(CHROME, ["--headless=new", "--hide-scrollbars", "--no-first-run", "--no-default-browser-check", `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`, "about:blank"], { stdio: "ignore" })
  let t
  for (let i = 0; i < 200 && !t; i++) { await sleep(200); try { t = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((x) => x.type === "page") } catch {} }
  if (!t) { br.kill(); throw new Error("브라우저 연결 실패") }
  const ws = new WebSocket(t.webSocketDebuggerUrl), wait = new Map(), errs = []
  let id = 0
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j })
  ws.onmessage = (m) => {
    const d = JSON.parse(m.data)
    if (d.id) { wait.get(d.id)?.(d); wait.delete(d.id); return }
    const p = d.params
    if (d.method === "Runtime.consoleAPICalled" && ["error", "warning"].includes(p.type)) errs.push(p.type + " " + p.args.map((x) => x.value ?? x.description ?? "").join(" ").slice(0, 200))
    else if (d.method === "Runtime.exceptionThrown") errs.push("exception " + (p.exceptionDetails.exception?.description ?? p.exceptionDetails.text).slice(0, 200))
    else if (d.method === "Log.entryAdded" && p.entry.level === "error" && !/BLOCKED_BY_CLIENT/.test(p.entry.text)) errs.push("log " + p.entry.text.slice(0, 160) + " " + (p.entry.url ?? ""))
  }
  const send = (method, params = {}) => new Promise((r, j) => {
    const n = ++id, to = setTimeout(() => j(new Error(method + " 30초 무응답")), 30000)
    wait.set(n, (d) => { clearTimeout(to); d.error ? j(new Error(method + " " + d.error.message)) : r(d.result) })
    ws.send(JSON.stringify({ id: n, method, params }))
  })
  const ev = async (expr) => { const r = await send("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? "evaluate"); return r.result.value }
  for (const d of ["Page", "Runtime", "Log", "Network"]) await send(d + ".enable")
  await send("Network.setBlockedURLs", { urls: ["googletagmanager.com", "google-analytics.com", "gc.zgo.at", "goatcounter.com", "giscus.app"].map((h) => `*${h}*`) })
  const size = async (w, h) => {
    const touch = w < 1000
    await send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: touch })
    await send("Emulation.setTouchEmulationEnabled", { enabled: touch })
  }
  let pre
  const open = async (url, theme = "light", ms = 2600) => {
    errs.length = 0
    if (pre) await send("Page.removeScriptToEvaluateOnNewDocument", { identifier: pre })
    pre = (await send("Page.addScriptToEvaluateOnNewDocument", { source: `try{localStorage.setItem("theme","${theme}")}catch{}` })).identifier
    await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: theme }] })
    await send("Page.navigate", { url: "about:blank" })
    await send("Page.navigate", { url })
    for (let i = 0; i < 100; i++) { try { if ((await ev("location.href+document.readyState")).endsWith("complete") && (await ev("location.href")) !== "about:blank") break } catch {} await sleep(100) }
    await ev("document.fonts.ready.then(()=>1)")
    await sleep(ms)
  }
  const shot = async (file, full) => {
    const { data } = await send("Page.captureScreenshot", { format: "jpeg", quality: 80, captureBeyondViewport: !!full, ...(full ? { clip: { x: 0, y: 0, width: await ev("innerWidth"), height: Math.min(await ev("document.documentElement.scrollHeight"), 16000), scale: 1 } } : {}) })
    writeFileSync(file, Buffer.from(data, "base64"))
  }
  const key = async (k, code, vk, modifiers = 0) => { for (const type of ["rawKeyDown", "keyUp"]) await send("Input.dispatchKeyEvent", { type, key: k, code, windowsVirtualKeyCode: vk, modifiers }) }
  const close = async () => {
    try { await Promise.race([send("Browser.close"), sleep(2000)]) } catch {}
    ws.close(); br.kill()
    for (let i = 0; i < 15 && existsSync(prof); i++) { await sleep(300); try { rmSync(prof, { recursive: true, force: true }) } catch {} }
    if (existsSync(prof)) console.error("프로필 남음 " + prof)
  }
  return { send, ev, size, open, shot, key, errs, close }
}
