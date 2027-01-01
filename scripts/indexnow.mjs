#!/usr/bin/env node
// IndexNow 알림 — 배포가 끝난 뒤 실행. 이전 배포 커밋 대비 바뀐 public HTML 중 sitemap에 있는 URL만 보낸다.
//   node scripts/indexnow.mjs <이전-배포-커밋> [--dry-run]
//   node scripts/indexnow.mjs --all [--dry-run]      # sitemap 전체(처음 한 번)
import { execFileSync } from "node:child_process"
import { readFileSync } from "node:fs"
import { fileURLToPath } from "node:url"
import path from "node:path"

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const args = process.argv.slice(2)
const dry = args.includes("--dry-run")
const all = args.includes("--all")
const since = args.find((a) => !a.startsWith("--"))
if (!all && !since) {
  console.error("사용법: node scripts/indexnow.mjs <이전-배포-커밋> [--dry-run] | --all [--dry-run]")
  process.exit(2)
}

const config = readFileSync(path.join(repo, "quartz.config.yaml"), "utf8")
const host = config.match(/^\s*baseUrl:\s*"?([^"\s]+)/m)?.[1]
const key = config.match(/^\s*indexNowKey:\s*"([0-9a-f]{8,128})"/m)?.[1]
if (!host || !key) {
  console.error("quartz.config.yaml에서 baseUrl 또는 seo.indexNowKey를 찾지 못했다.")
  process.exit(1)
}

const sitemap = readFileSync(path.join(repo, "public/sitemap.xml"), "utf8")
const listed = new Set([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]))

let urls
if (all) {
  urls = [...listed]
} else {
  const changed = execFileSync(
    "git",
    ["-c", "core.quotePath=false", "diff", "--name-only", since, "HEAD", "--", "public"],
    { cwd: repo, encoding: "utf8" },
  )
    .split("\n")
    .filter((f) => f.endsWith(".html"))
  // public/a/b.html → /a/b, public/a/index.html → /a/ (sitemap 규칙과 같다)
  const toUrl = (f) => {
    const slug = f.replace(/^public\//, "").replace(/\.html$/, "")
    const simple = slug === "index" ? "" : slug.replace(/\/index$/, "/")
    return `https://${host}/${encodeURI(simple)}`
  }
  urls = [...new Set(changed.map(toUrl))].filter((u) => listed.has(u))
}

console.log(`${urls.length}개 URL${dry ? " (dry-run, 전송 안 함)" : ""}`)
for (const u of urls.slice(0, 20)) console.log(`  ${u}`)
if (urls.length > 20) console.log(`  … 외 ${urls.length - 20}개`)
if (dry || urls.length === 0) process.exit(0)

const res = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({
    host,
    key,
    keyLocation: `https://${host}/${key}.txt`,
    urlList: urls.slice(0, 10000),
  }),
})
// 200·202는 접수. 403은 키 파일이 아직 배포되지 않았을 때.
console.log(`IndexNow 응답: ${res.status} ${res.statusText}`)
process.exit(res.ok ? 0 : 1)
