// 정상 orbit 픽스처: yaw·pitch만으로 정해지는 막대 네 개
export default function draw(ctx, { yaw, pitch, width, height, colors }) {
  const a = (yaw * Math.PI) / 180, p = (pitch * Math.PI) / 180
  for (let i = 0; i < 4; i++) {
    const x = width / 2 + Math.cos(a + i * 0.7) * width * 0.35
    const y = height / 2 + Math.sin(a + i * 0.7) * Math.sin(p) * height * 0.3
    const h = (40 + i * 30) * Math.cos(p)
    ctx.fillStyle = i ? colors.gray : colors.secondary
    ctx.fillRect(x - 12, y - h, 24, h)
  }
}
