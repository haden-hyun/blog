// BallTree 최근접 탐색: 입력점에서 퍼진 원이 후보에 닿고, 원과 겹치는 Ball만 열고 닿지 않는 Ball은 버린다.
// 중심·반지름·거리·열지 여부는 모두 아래 점 좌표에서 계산한다. 글은 이름·좌표·거리만 둔다.
const Q = [8, 5]
const GROUPS = {
  B2: [[1, 2], [2, 6], [3, 4], [3, 5]],
  B3: [[5, 4], [5, 6], [7, 7], [7, 8], [8, 3]],
  B6: [[5, 4], [8, 3]],
  B7: [[5, 6], [7, 7], [7, 8]],
}
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1])
const nearest = (pts) => pts.reduce((m, p) => (dist(p, Q) < dist(m, Q) ? p : m))
const ball = (pts) => {
  const c = [0, 1].map((i) => pts.reduce((s, p) => s + p[i], 0) / pts.length)
  const r = Math.max(...pts.map((p) => dist(p, c)))
  return { pts, c, r, d: dist(c, Q), min: Math.max(0, dist(c, Q) - r) }
}
const B = Object.fromEntries(Object.entries(GROUPS).map(([k, pts]) => [k, ball(pts)]))
const [FIRST, SECOND] = ["B6", "B7"].sort((a, b) => B[a].d - B[b].d)
const CAND = nearest(B[FIRST].pts), BEST = dist(CAND, Q)
const OTHER = nearest(B[SECOND].pts)
const OPEN = B[SECOND].min < BEST, DROP = B.B2.min >= BEST
const ANSWER = OPEN && dist(OTHER, Q) < BEST ? OTHER : CAND
const EDGE = [0, 1].map((i) => Q[i] + (B.B2.c[i] - Q[i]) * (B.B2.min / B.B2.d)) // B2에서 가장 가까운 테두리

export default function draw(ctx, { progress, width, height, colors, util }) {
  const { seg, lerp, ease, text } = util
  const k = Math.min((width - 8) / 10.5, (height - 16) / 7.2)
  const X = (x) => width / 2 + (x - 4.85) * k, Y = (y) => height / 2 - (y - 5.17) * k
  const near = ease(seg(progress, 0, 0.12)), split = ease(seg(progress, 0.15, 0.27))
  const grow = ease(seg(progress, 0.3, 0.47)), hit = seg(progress, 0.45, 0.5)
  const lens = seg(progress, 0.54, 0.6), probe = ease(seg(progress, 0.59, 0.7))
  const reach = ease(seg(progress, 0.74, 0.83)), drop = ease(seg(progress, 0.84, 0.92))

  const circle = (c, r) => { ctx.beginPath(); ctx.arc(X(c[0]), Y(c[1]), Math.max(0, r * k), 0, Math.PI * 2) }
  const line = (a, b, f, color, w) => {
    ctx.strokeStyle = color; ctx.lineWidth = w
    ctx.beginPath(); ctx.moveTo(X(a[0]), Y(a[1])); ctx.lineTo(X(lerp(a[0], b[0], f)), Y(lerp(a[1], b[1], f))); ctx.stroke()
  }
  // 색: 탐색 원 = secondary, 바깥 Ball B3 = 회색, 점을 담은 Ball = cat1~3
  const hue = { B3: colors.gray, B6: colors.cat1, B7: colors.cat2, B2: colors.cat3 }
  const ring = (id, alpha, on, fill) => {
    const { c, r } = B[id]
    circle(c, r)
    if (fill) { ctx.globalAlpha = 0.16 * fill; ctx.fillStyle = hue[id]; ctx.fill() }
    ctx.globalAlpha = alpha; ctx.strokeStyle = hue[id]; ctx.lineWidth = lerp(1.5, 2.5, on); ctx.stroke()
  }
  const label = (s, x, y, alpha, o = {}) => { ctx.globalAlpha = alpha; text(ctx, s, x, y, { size: 12, color: colors.darkgray, ...o }) }

  // Ball
  const b2 = lerp(1, 0.45, DROP ? drop : 0)
  ring("B2", b2, 0, 0.6 * (1 - drop))
  ring("B3", lerp(0.5, 1, near), near, 0)
  ring(FIRST, split, split, split)
  ring(SECOND, split * lerp(0.5, 1, lens), lens, OPEN ? lens : 0)
  label("B2", X(0.95), Y(4.95), b2, { align: "center" })
  label("B3", X(8.95), Y(8.05), lerp(0.5, 1, near), { align: "center" })
  label("B6", X(5.95), Y(3.1), split, { align: "center" })
  label("B7", X(6.05), Y(7.75), split, { align: "center" })

  // 탐색 원: 후보에 닿을 때까지 퍼진다
  if (grow > 0) {
    circle(Q, BEST * grow)
    ctx.globalAlpha = 0.1; ctx.fillStyle = colors.secondary; ctx.fill()
    ctx.globalAlpha = 1; ctx.strokeStyle = colors.secondary; ctx.lineWidth = 2.5; ctx.setLineDash([6, 5]); ctx.stroke(); ctx.setLineDash([])
    line(Q, CAND, grow, colors.secondary, 2)
    label(BEST.toFixed(1), X(Q[0]) + 5, Y((Q[1] + CAND[1]) / 2 + 0.2), hit, { mono: true })
  }
  // 원과 겹친 부분
  if (OPEN && lens > 0) {
    ctx.save(); circle(B[SECOND].c, B[SECOND].r); ctx.clip()
    circle(Q, BEST); ctx.globalAlpha = 0.25 * lens * (1 - drop); ctx.fillStyle = colors.secondary; ctx.fill(); ctx.restore()
  }
  ctx.globalAlpha = 1
  if (probe > 0) {
    line(Q, OTHER, probe, hue[SECOND], 2)
    label(dist(OTHER, Q).toFixed(2), X(7.62) + 8, Y(5.8), seg(probe, 0.7, 1), { mono: true })
  }
  ctx.globalAlpha = 1
  if (reach > 0) {
    line(Q, EDGE, reach, hue.B2, 2)
    ctx.globalAlpha = seg(reach, 0.7, 1); ctx.fillStyle = hue.B2 // 잰 곳: B2 테두리
    ctx.beginPath(); ctx.arc(X(EDGE[0]), Y(EDGE[1]), 3, 0, Math.PI * 2); ctx.fill()
    label(B.B2.min.toFixed(2), X(5.32), Y(4.65) - 14, seg(reach, 0.7, 1), { mono: true, align: "center" })
  }

  // 점: 속한 Ball의 색과 모양(○ △ □). B3의 점은 나뉘기 전까지 회색 ○
  const mark = (p, shape, color, alpha) => {
    const x = X(p[0]), y = Y(p[1])
    ctx.beginPath()
    if (shape === "tri") { ctx.moveTo(x, y - 6); ctx.lineTo(x + 5.5, y + 4); ctx.lineTo(x - 5.5, y + 4); ctx.closePath() }
    else if (shape === "box") ctx.rect(x - 4, y - 4, 8, 8)
    else ctx.arc(x, y, 4.5, 0, Math.PI * 2)
    ctx.globalAlpha = alpha; ctx.fillStyle = colors.light; ctx.fill()
    ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.stroke()
  }
  if (split < 1) for (const p of B.B3.pts) mark(p, "dot", colors.gray, 1 - split)
  for (const id of ["B6", "B7"]) for (const p of B[id].pts) mark(p, id === "B7" ? "tri" : "dot", hue[id], split)
  for (const p of B.B2.pts) mark(p, "box", hue.B2, b2)
  if (hit > 0) {
    ctx.globalAlpha = hit; ctx.fillStyle = colors.secondary
    ctx.beginPath(); ctx.arc(X(ANSWER[0]), Y(ANSWER[1]), lerp(4, 7, hit), 0, Math.PI * 2); ctx.fill()
    label(`(${ANSWER})`, X(ANSWER[0]) + 12, Y(ANSWER[1]) + 11, hit, { weight: 600, color: colors.dark })
  }
  // 버린 Ball의 ✕
  if (DROP && drop > 0) {
    const s = 0.55 * drop
    ctx.globalAlpha = 1
    line([1.9 - s, 3.75 - s], [1.9 + s, 3.75 + s], 1, colors.darkgray, 3)
    line([1.9 - s, 3.75 + s], [1.9 + s, 3.75 - s], 1, colors.darkgray, 3)
  }
  // 입력점(마름모)
  const qx = X(Q[0]), qy = Y(Q[1])
  ctx.globalAlpha = 1; ctx.fillStyle = colors.dark
  ctx.beginPath(); ctx.moveTo(qx, qy - 6); ctx.lineTo(qx + 6, qy); ctx.lineTo(qx, qy + 6); ctx.lineTo(qx - 6, qy); ctx.fill()
  label(`(${Q})`, qx + 10, qy, 1)
  ctx.globalAlpha = 1
}
