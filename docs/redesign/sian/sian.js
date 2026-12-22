// 시안 진입점. 화면별 모듈을 불러오고 SPA 이동(nav)마다 다시 적용한다.
const mods = await Promise.all(["shell", "home", "note", "lists", "visual"].map((n) => import(`/__sian/${n}.js`).catch(() => null)))
const apply = () => { for (const m of mods) try { m?.apply?.() } catch (e) { console.error("[sian]", e) } }
document.addEventListener("nav", apply)
apply()
