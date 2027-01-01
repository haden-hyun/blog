import type { PageFrame, PageFrameProps } from "@quartz-community/types"
import type { ComponentChildren } from "preact"

// 기본 프레임과 같은 구조 — 본문 단(.center)만 `main` 랜드마크로 낸다. 건너뛰기 링크가 `#main`으로 온다.
export const MainFrame: PageFrame = {
  name: "main",
  render(props: PageFrameProps): unknown {
    // 주의: 설치된 types 패키지의 PageFrameProps에는 topbar가 없다(코어에는 있다).
    const { componentData, header, beforeBody, pageBody, afterBody, left, right, footer } = props
    const topbar = (props as PageFrameProps & { topbar?: unknown[] }).topbar ?? []
    type Slot = (props: typeof componentData) => unknown
    const one = (C: Slot): ComponentChildren => C(componentData) as ComponentChildren
    const all = (list: Slot[]): ComponentChildren => list.map(one)
    return (
      <>
        <div class="topbar">{all(topbar as Slot[])}</div>
        <div class="left sidebar">{all(left as Slot[])}</div>
        <main class="center" id="main" tabindex={-1}>
          <div class="page-header">
            {header.length > 0 && <header>{all(header as Slot[])}</header>}
            <div class="popover-hint">{all(beforeBody as Slot[])}</div>
          </div>
          {one(pageBody as Slot)}
          <hr />
          <div class="page-footer">{all(afterBody as Slot[])}</div>
        </main>
        <div class="right sidebar">{all(right as Slot[])}</div>
        {one(footer as Slot)}
      </>
    )
  },
}

// 404 전용 — 코어 minimal 프레임에는 상단 바가 없어 내비·로고가 사라지므로 상단 바 + 본문 한 단 + 푸터로 낸다.
export const NotFoundFrame: PageFrame = {
  name: "notfound",
  render(props: PageFrameProps): unknown {
    const { componentData, pageBody, footer } = props
    const topbar = (props as PageFrameProps & { topbar?: unknown[] }).topbar ?? []
    type Slot = (props: typeof componentData) => unknown
    const one = (C: Slot): ComponentChildren => C(componentData) as ComponentChildren
    return (
      <>
        <div class="topbar">{(topbar as Slot[]).map(one)}</div>
        <main class="center minimal" id="main" tabindex={-1}>
          {one(pageBody as Slot)}
        </main>
        {one(footer as Slot)}
      </>
    )
  },
}
