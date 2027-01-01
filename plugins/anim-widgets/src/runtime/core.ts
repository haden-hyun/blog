// ```anim 위젯 공용 코어. 블로그(anim.inline.ts)·Obsidian 미리보기(obsidian/src/runtime.ts)가 같이 쓴다.
// 위젯 동작(단계 진행·rAF 루프·cycle/hold·HiDPI·동작 줄이기·화면 밖 정지)은 여기 한 벌만 둔다.
// 플랫폼 차이(정리 등록·테마 신호·색 읽기)는 Host로 받는다. 표준 DOM만 쓴다.
import { makeUtil, PITCH_MAX, PITCH_MIN, type Util } from "../util"

export type Draw = (ctx: CanvasRenderingContext2D, frame: Frame) => void
export interface Frame {
  t: number
  progress: number
  width: number
  height: number
  colors: Record<string, string>
  reduced: boolean
  yaw?: number // orbit에만 있다(도, 0 이상 360 미만)
  pitch?: number // orbit에만 있다(도, PITCH_MIN~PITCH_MAX)
  util: Util
}

export interface Host {
  tag: string // 콘솔 로그 접두어
  register(cleanup: () => void): void
  onThemeChange(fn: () => void): void
  readColors(): Record<string, string>
}

export const COLOR_VARS = ["light", "lightgray", "gray", "darkgray", "dark", "secondary", "tertiary", "highlight", "cat1", "cat2", "cat3", "cat4"]

export const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches

/** documentElement의 Quartz 테마 변수를 읽는다(블로그·검증기 프로브). */
export function readColors(): Record<string, string> {
  const style = getComputedStyle(document.documentElement)
  const colors: Record<string, string> = {}
  for (const name of COLOR_VARS) colors[name] = style.getPropertyValue(`--${name}`).trim()
  colors.font = style.getPropertyValue("--bodyFont").trim() || "sans-serif"
  colors.mono = style.getPropertyValue("--codeFont").trim() || "monospace"
  return colors
}

function onVisible(host: Host, el: Element, fn: (visible: boolean) => void) {
  // 주의: 비율이 임계 아래로 내려갈 때도 isIntersecting이 true일 수 있어 비율로 판정하고, 상태가 바뀔 때만 알린다.
  let shown: boolean | undefined
  const io = new IntersectionObserver(
    ([entry]) => {
      const visible = (entry?.intersectionRatio ?? 0) >= 0.15
      if (visible === shown) return
      shown = visible
      fn(visible)
    },
    { threshold: [0, 0.15] },
  )
  io.observe(el)
  host.register(() => io.disconnect())
}

function controlButton(bar: HTMLElement, label: string, glyph: string, onClick: () => void) {
  const button = document.createElement("button")
  button.type = "button"
  button.className = "anim-btn"
  button.setAttribute("aria-label", label)
  button.textContent = glyph
  button.addEventListener("click", onClick)
  bar.appendChild(button)
  return button
}

export interface Step {
  say: string
  on: string[]
  flow: string[]
}

/** 단계 진행 컨트롤러를 붙이고 버튼 줄(bar)을 돌려준다. bar는 say 바로 뒤에 들어간다. */
export function initSteps(root: HTMLElement, svg: SVGSVGElement, say: HTMLElement, steps: Step[], interval: number, autoplay: boolean, host: Host) {
  let index = 0
  let timer: number | undefined
  let paused = !autoplay

  const render = () => {
    const step = steps[index]!
    svg.querySelectorAll<SVGElement>("[id]").forEach((el) => {
      el.classList.toggle("is-on", step.on.includes(el.id))
      el.classList.toggle("is-flow", step.flow.includes(el.id))
    })
    say.textContent = `${index + 1}/${steps.length} · ${step.say}`
  }
  const go = (n: number) => {
    index = (n + steps.length) % steps.length
    render()
  }

  const bar = document.createElement("div")
  bar.className = "anim-controls"
  const stop = () => {
    window.clearInterval(timer)
    timer = undefined
    playButton.textContent = "▶"
    playButton.setAttribute("aria-label", "재생")
  }
  const start = () => {
    if (timer !== undefined || reducedMotion()) return
    timer = window.setInterval(() => go(index + 1), interval)
    playButton.textContent = "❚❚"
    playButton.setAttribute("aria-label", "일시정지")
  }
  controlButton(bar, "이전 단계", "‹", () => {
    paused = true
    stop()
    go(index - 1)
  })
  const playButton = controlButton(bar, "재생", "▶", () => {
    if (reducedMotion()) return go(index + 1) // 동작 줄이기: 재생 = 한 단계 넘김
    paused = timer !== undefined
    if (paused) stop()
    else start()
  })
  controlButton(bar, "다음 단계", "›", () => {
    paused = true
    stop()
    go(index + 1)
  })
  root.insertBefore(bar, say.nextSibling)
  // 동작 줄이기면 마지막(요약) 단계에서 시작한다 — 정지 화면이 완성 그림이어야 한다.
  if (reducedMotion()) index = steps.length - 1
  render()

  // 다시 화면에 들어오면 처음부터 — 사용자가 멈췄거나 동작 줄이기면 위치를 지킨다.
  onVisible(host, root, (visible) => {
    if (!visible) return stop()
    if (paused || reducedMotion()) return
    go(0)
    start()
  })
  host.register(stop)
  return bar
}

/**
 * canvas 루프를 붙인다. 그리기 함수는 플랫폼이 불러와 use()로 넘긴다(undefined면 루프를 멈춘다).
 * orbit을 주면 루프 없이 progress 1로 그리고, 조작할 때만 다시 그린다.
 * use()는 이미 정리된 위젯이면 아무것도 하지 않고 false를 돌려준다. ctx를 못 얻으면 undefined.
 */
export function initCanvas(root: HTMLElement, stage: HTMLElement, canvas: HTMLCanvasElement, src: string, cycle: number, hold: number, host: Host, orbit?: Orbit) {
  const ctx = canvas.getContext("2d")
  if (!ctx) return

  let draw: Draw | undefined
  let colors: Record<string, string> = {}
  let util = makeUtil(colors)
  let width = 0
  let height = 0
  let raf = 0
  let elapsed = 0
  let last = 0
  let visible = false
  let paused = false
  let alive = true

  const paint = () => {
    if (!draw || width === 0) return
    const reduced = reducedMotion()
    const t = reduced || orbit ? cycle : elapsed % (cycle + hold)
    const dpr = window.devicePixelRatio || 1
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, width, height)
    try {
      draw(ctx, { t, progress: Math.min(1, t / cycle), width, height, colors, reduced, yaw: orbit?.yaw, pitch: orbit?.pitch, util })
    } catch (e) {
      console.error(`[${host.tag}] ${src}`, e)
      stopLoop()
    }
  }
  const readTheme = () => {
    colors = host.readColors()
    util = makeUtil(colors)
  }
  // 주의: Obsidian 코드블록 프로세서는 문서에 붙기 전의 el을 받을 수 있다. 색은 실제로 배치된 뒤(ResizeObserver 첫 호출)에 읽는다.
  const resize = () => {
    readTheme()
    const dpr = window.devicePixelRatio || 1
    width = stage.clientWidth
    height = stage.clientHeight
    canvas.width = Math.round(width * dpr)
    canvas.height = Math.round(height * dpr)
    paint()
  }
  const tick = (now: number) => {
    // 첫 rAF 타임스탬프는 startLoop의 performance.now()보다 이를 수 있다 → 음수면 progress < 0이 된다.
    elapsed += Math.min(100, Math.max(0, now - last)) // 상한: 탭 복귀 시 시간이 튀지 않게
    last = now
    paint()
    raf = requestAnimationFrame(tick)
  }
  const startLoop = () => {
    if (orbit || raf || !draw || !visible || paused || reducedMotion()) return
    last = performance.now()
    raf = requestAnimationFrame(tick)
  }
  const stopLoop = () => {
    cancelAnimationFrame(raf)
    raf = 0
  }

  const bar = document.createElement("div")
  if (orbit) {
    bar.className = "anim-controls"
    attachOrbit(canvas, bar, orbit, paint, host)
    root.insertBefore(bar, stage.nextSibling)
  } else {
    bar.className = "anim-controls anim-overlay"
    const toggle = controlButton(bar, "일시정지", "❚❚", () => {
      paused = !paused
      toggle.textContent = paused ? "▶" : "❚❚"
      toggle.setAttribute("aria-label", paused ? "재생" : "일시정지")
      if (paused) stopLoop()
      else startLoop()
    })
    if (reducedMotion()) bar.hidden = true
    stage.appendChild(bar)
  }

  const ro = new ResizeObserver(resize)
  ro.observe(stage)
  host.onThemeChange(() => {
    readTheme()
    paint()
  })
  onVisible(host, root, (v) => {
    visible = v
    if (!v) return stopLoop()
    if (!paused) elapsed = 0 // 다시 화면에 들어오면 처음부터
    startLoop()
  })
  host.register(() => {
    alive = false
    stopLoop()
    ro.disconnect()
  })

  const use = (fn: Draw | undefined) => {
    if (!alive) return false
    draw = fn
    if (fn) {
      resize()
      startLoop()
    } else stopLoop()
    return true
  }
  return { bar, use }
}

export interface Orbit {
  yaw: number
  pitch: number
}

/** 끌기·버튼·화살표 키로 yaw(좌우)·pitch(상하)를 돌린다. 휠은 좌우만,  그림을 누른 뒤 포인터가 그 위에 있는 동안만 받는다 — 페이지 스크롤을 뺏지 않는다. */
function attachOrbit(canvas: HTMLCanvasElement, bar: HTMLElement, orbit: Orbit, paint: () => void, host: Host) {
  const normalize = (yaw: number) => ((yaw % 360) + 360) % 360
  orbit.yaw = normalize(orbit.yaw)
  const start = { ...orbit }
  let raf = 0
  let last: { x: number; y: number } | undefined
  let wheelOn = false

  const turnTo = (yaw: number, pitch = orbit.pitch) => {
    orbit.yaw = normalize(yaw)
    orbit.pitch = Math.max(PITCH_MIN, Math.min(PITCH_MAX, pitch))
    raf ||= requestAnimationFrame(() => {
      raf = 0
      paint()
    })
  }
  const on = <K extends keyof HTMLElementEventMap>(type: K, fn: (e: HTMLElementEventMap[K]) => void) => {
    canvas.addEventListener(type, fn, { passive: false })
    host.register(() => canvas.removeEventListener(type, fn))
  }
  const release = () => (last = undefined)

  canvas.tabIndex = 0
  on("pointerdown", (e) => {
    if (e.button !== 0 || !e.isPrimary) return
    wheelOn = true
    last = { x: e.clientX, y: e.clientY }
    canvas.setPointerCapture(e.pointerId)
  })
  on("pointermove", (e) => {
    if (e.pointerType === "mouse" && !e.buttons) release() // pointerup을 놓친 경우(macOS Ctrl+클릭 메뉴 등)
    if (!last || !e.isPrimary) return
    // 앞면이 손을 따라오는 방향이다. 터치·펜의 세로 움직임은 페이지 스크롤이라 좌우만 받는다.
    const dy = e.pointerType === "mouse" ? e.clientY - last.y : 0
    turnTo(orbit.yaw + (e.clientX - last.x) * 0.5, orbit.pitch + dy * 0.5)
    last = { x: e.clientX, y: e.clientY }
  })
  on("pointerup", release)
  on("pointercancel", release)
  on("dragstart", (e) => e.preventDefault()) // 글 선택이 캔버스에 걸쳐 있으면 브라우저가 선택 영역 끌기를 시작해 회전이 멈춘다
  on("pointerleave", () => (wheelOn = false))
  on("wheel", (e) => {
    if (e.ctrlKey || !wheelOn) return // Ctrl+휠·트랙패드 확대는 브라우저 몫이다
    e.preventDefault()
    // 마우스 휠 한 칸은 6도, 트랙패드의 잘게 나뉜 이벤트는 움직인 만큼만 돈다. deltaMode ≠ 0이면 단위가 줄·쪽이다.
    const delta = (e.deltaY || e.deltaX) * (e.deltaMode ? 100 : 1)
    turnTo(orbit.yaw + Math.max(-6, Math.min(6, delta * 0.06)))
  })
  on("keydown", (e) => {
    if (e.key === "Escape") wheelOn = false
    const step = { ArrowLeft: [-6, 0], ArrowRight: [6, 0], ArrowUp: [0, 6], ArrowDown: [0, -6] }[e.key]
    if (!step || e.ctrlKey || e.metaKey || e.altKey) return // Alt+← 같은 브라우저 단축키는 그대로 둔다
    e.preventDefault()
    turnTo(orbit.yaw + step[0]!, orbit.pitch + step[1]!)
  })
  host.register(() => cancelAnimationFrame(raf))

  controlButton(bar, "왼쪽으로 돌리기", "‹", () => turnTo(orbit.yaw - 15))
  controlButton(bar, "더 위에서 보기", "↑", () => turnTo(orbit.yaw, orbit.pitch + 15))
  controlButton(bar, "처음 방향으로", "↺", () => turnTo(start.yaw, start.pitch))
  controlButton(bar, "더 낮게 보기", "↓", () => turnTo(orbit.yaw, orbit.pitch - 15))
  controlButton(bar, "오른쪽으로 돌리기", "›", () => turnTo(orbit.yaw + 15))
  const hint = document.createElement("span")
  hint.className = "anim-hint"
  hint.textContent = "끌어서 돌리기"
  const wheelHint = document.createElement("span")
  wheelHint.textContent = " · 누른 뒤엔 휠로도"
  hint.appendChild(wheelHint)
  bar.appendChild(hint)
}

export function initVideo(video: HTMLVideoElement, host: Host) {
  video.muted = true // 주의: 속성만으로는 일부 브라우저가 자동재생을 막는다
  if (reducedMotion()) {
    video.controls = true
    return
  }
  onVisible(host, video, (visible) => {
    if (visible) void video.play().catch(() => (video.controls = true))
    else video.pause()
  })
  host.register(() => video.pause())
}
