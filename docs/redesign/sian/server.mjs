// 시안 서버: 커밋된 public/을 띄우고 HTML마다 시안 CSS·JS를 덧입힌다. 사용: node server.mjs [port]
// 방문 집계(GA·GoatCounter)와 댓글(giscus) 스크립트는 빼고 내보낸다 — 로컬에서 열어도 라이브 통계가 오염되지 않는다.
import http from "node:http"
import { readFileSync, existsSync, statSync } from "node:fs"
import { join, extname, dirname, normalize, sep } from "node:path"
import { fileURLToPath } from "node:url"
const here = dirname(fileURLToPath(import.meta.url))
const ROOT = join(here, "../../../public")
const T = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png", ".webp": "image/webp", ".svg": "image/svg+xml", ".gif": "image/gif", ".jpg": "image/jpeg", ".xml": "text/xml", ".mp4": "video/mp4", ".woff2": "font/woff2" }
const STRIP = /<script\b[^>]*>[^<]*<\/script>/gi
const TRACK = /googletagmanager|google-analytics|gtag\(|gc\.zgo\.at|goatcounter|giscus/
const INJECT = `<link rel="stylesheet" href="/__sian/sian.css"><script type="module" src="/__sian/sian.js"></script>`
const inside = (root, f) => f === normalize(root + sep) || f.startsWith(normalize(root) + sep)
export const start = (port = 0) => new Promise((ok) => {
  const s = http.createServer((q, r) => {
    let p
    try { p = decodeURIComponent(q.url.split("?")[0]) } catch { r.writeHead(400).end(); return }
    if (p === "/api/stats") { r.writeHead(200, { "Content-Type": T[".json"] }).end(readFileSync(join(here, "../../../.omc/research/design/audit/stats-fixture.json"))); return }
    // /__sian/ = 이 폴더, /__wf/ = 와이어프레임 폴더(kit/data.js 등 재사용)
    const pre = p.startsWith("/__sian/") ? [8, here] : p.startsWith("/__wf/") ? [6, join(here, "../wireframe")] : null
    if (pre) {
      const f = normalize(join(pre[1], p.slice(pre[0])))
      if (!inside(pre[1], f) || !existsSync(f) || !statSync(f).isFile()) { r.writeHead(404).end(); return }
      r.writeHead(200, { "Content-Type": T[extname(f)] ?? "text/plain", "Cache-Control": "no-store" }).end(readFileSync(f)); return
    }
    const f = normalize(join(ROOT, p))
    if (!inside(ROOT, f)) { r.writeHead(403).end(); return }
    const hit = [f, f.replace(/[\\/]$/, "") + ".html", join(f, "index.html")].find((x) => existsSync(x) && statSync(x).isFile())
    const out = hit ?? join(ROOT, "404.html")
    let body = readFileSync(out)
    if (extname(out) === ".html") body = body.toString("utf8").replace(STRIP, (m) => (TRACK.test(m) ? "" : m)).replace("</head>", INJECT + "</head>")
    r.writeHead(hit ? 200 : 404, { "Content-Type": T[extname(out)] ?? "application/octet-stream", "Cache-Control": "no-store" }).end(body)
  }).listen(port, "127.0.0.1", () => ok({ port: s.address().port, close: () => { s.closeAllConnections(); s.close() } }))
})
if (process.argv[1] === fileURLToPath(import.meta.url)) console.log("http://127.0.0.1:" + (await start(+process.argv[2] || 0)).port)
