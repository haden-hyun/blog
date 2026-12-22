// 상단 바와 푸터를 그린다. 사용: <body data-tab="home|topics|archive|about|none">, 본문은 <main class="page" id="main">.
(() => {
  if (!document.querySelector("meta[name=viewport]")) document.head.insertAdjacentHTML("afterbegin", '<meta name="viewport" content="width=device-width, initial-scale=1">')
  if (/[?&]qa\b/.test(location.search)) document.documentElement.classList.add("qa")
  const tab = document.body.dataset.tab
  const tabs = [["home", "Home"], ["topics", "Topics"], ["archive", "Archive"], ["about", "About"]]
  const top = `<a class="wf-skip" href="#main">Skip to content</a>
<div class="page"><header class="wf-top" data-wf="G-05 topbar"><a class="wf-logo" href="home.html">HAEJUN RECORDS</a>
<nav class="wf-tabs" aria-label="Main" data-wf="G-02">${tabs.map(([k, l]) => `<a href="${k}.html"${k === tab ? ' aria-current="page"' : ""}>${l}</a>`).join("")}</nav>
<div class="wf-tools"><span class="wf-search" data-wf="G-03">Search ⌘K</span>${document.body.dataset.focus ? '<span class="wf-icon" data-wf="N-14">▥</span>' : ""}<span class="wf-icon" data-wf="G-04">☀</span></div></header></div>`
  const foot = `<div class="page"><footer class="wf-foot" data-wf="G-07 footer"><span>© 2026 Haejun Hyun</span><span>BUILT WITH OBSIDIAN + QUARTZ</span><span class="links"><a href="#">GitHub</a><a href="#">LinkedIn</a><a href="#">RSS</a></span></footer></div>`
  document.body.insertAdjacentHTML("afterbegin", top)
  document.body.insertAdjacentHTML("beforeend", foot)
  const st = document.createElement("style")
  st.textContent = ".wf-skip{position:absolute;left:-999px}.wf-skip:focus{left:8px;top:8px;background:#000;color:#fff;padding:8px;z-index:99}"
  document.head.append(st)
})()
