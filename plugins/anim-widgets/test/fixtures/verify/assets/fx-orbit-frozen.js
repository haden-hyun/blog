export default function draw(ctx, { width, height, colors }) {
  ctx.fillStyle = colors.gray
  ctx.fillRect(width / 4, height / 4, width / 2, height / 2)
}
