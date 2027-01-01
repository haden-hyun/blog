let n = 0
export default function draw(ctx, { yaw }) {
  if (yaw > 200) return
  ctx.fillStyle = "#336699"
  ctx.fillRect(yaw + n++, 20, 120, 120)
}
