// 이어 읽기(More in) 후보 선정 — 규칙은 docs 02 §2.6. 순수 함수라 빌드 산출물 없이도 표로 검증할 수 있다.
export interface MoreInNote {
  slug: string
  title: string
  desc: string
  folder: string
  topic: string
  /** 폴더 세그먼트별 표시명. */
  path: string[]
  series: string
  ep?: number
  /** 작성일(ms). */
  created: number
  tags: string[]
}

export interface MoreInResult {
  picks: MoreInNote[]
  /** 뽑힌 글을 모두 담는 가장 좁은 폴더 경로. */
  label: string
  labelName: string
}

const DAY = 864e5

/**
 * @param score 개념 태그·직접 링크 점수(related-notes score.ts). 넓힌 단계의 순서에만 쓴다.
 * @param pool 후보 — 자신·Backlinks는 호출자가 이미 뺀 목록(같은 시리즈는 여기서 뺀다)
 */
export function pickMoreIn(note: MoreInNote, pool: MoreInNote[], score: (n: MoreInNote) => number, max = 3): MoreInResult | null {
  const near = (a: MoreInNote, b: MoreInNote) =>
    Math.abs(a.created - note.created) / DAY - Math.abs(b.created - note.created) / DAY || a.title.localeCompare(b.title, "ko", { numeric: true })
  const ranked = (a: MoreInNote, b: MoreInNote) => score(b) - score(a) || near(a, b)

  const candidates = pool.filter((n) => n.slug !== note.slug && !(note.series && n.series === note.series))
  const segs = note.folder.split("/").filter(Boolean)
  const picks: MoreInNote[] = []

  // 폴더가 곧 시리즈면 같은 폴더 후보가 없다 — 같은 주제의 다른 시리즈 첫 편부터 놓는다.
  const seriesFolder = Boolean(note.series) && !candidates.some((n) => n.folder === note.folder)
  if (seriesFolder) {
    const firsts = candidates
      .filter((n) => n.topic === note.topic && n.series && !candidates.some((m) => m.series === n.series && (m.ep ?? NaN) < (n.ep ?? NaN)))
      .sort(near)
    picks.push(...firsts.slice(0, max))
  }

  // 같은 폴더(작성일 순) → 한 단계씩 상위 폴더 → 주제 전체(점수 순, 같으면 작성일 순).
  for (let d = segs.length; d >= 1 && picks.length < max; d--) {
    const scope = segs.slice(0, d).join("/")
    const inScope = (n: MoreInNote) => (d === segs.length ? n.folder === scope : `${n.folder}/`.startsWith(`${scope}/`))
    const found = candidates.filter((n) => inScope(n) && !picks.includes(n)).sort(d === segs.length ? near : ranked)
    picks.push(...found.slice(0, max - picks.length))
  }
  if (picks.length === 0) return null

  let common = segs
  for (const p of picks) {
    const s = p.folder.split("/")
    let i = 0
    while (i < common.length && s[i] === common[i]) i++
    common = common.slice(0, i)
  }
  if (common.length === 0) return null
  const label = common.join("/")
  const named = [note, ...pool].find((n) => `${n.folder}/`.startsWith(`${label}/`))
  return { picks, label, labelName: named?.path[common.length - 1] ?? common[common.length - 1]! }
}
