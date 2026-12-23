# Mac 인수인계 — 블로그 재설계 ④⑤⑥ 구현

**진행 현황(2026-12-23)**
- 시안 단계 완료. 이후 구현(⑤)은 코디네이터가 워커로 나눠 진행 중이다.
- 결정 1: 노트 글쓴이 한 줄(N-12)은 삭제 — 만들지 않는다. 글 끝은 `series-pager → More in → Backlinks → 댓글`.
- 결정 2: 사이드바 GRAPH는 작은 그림을 TOC 아래에 유지(D3 버튼화 번복). `showPlate` 옵션 불필요.
- 결정 3: 푸터는 콜로폰 2줄(위: 레이블 이름 + GitHub↗·LinkedIn↗·RSS, 아래: © 2026 Haejun Hyun + Built with Obsidian + Quartz, 점선) — `sian/shell.js`·`shell.css`.
- 히어로는 굵은 줄 인쇄 띠로 확정(변경 없음).

작성: 2026-12-22. 브랜치 `feat/design-architecture`(기준 `v5` 8badb606, 원격에 푸시됨).
이 문서는 임시다. CLAUDE.md는 새 계획·핸드오프 문서를 금지하지만 사용자가 요청해 `docs/redesign/`(⑥에서 폴더째 삭제) 안에 둔다. **⑥에서 이 파일도 지운다.**

## 0. 한 줄 요약

Windows PC에서 ①정의 ②와이어프레임 ③시안(홈·노트·목록·전역·시각 재검증)까지 끝냈다. 원고(`content/`)와 `node_modules`·`.quartz`가 없어 **빌드가 필요한 ④고장 수리 · ⑤구현 · ⑥정리는 Mac에서** 한다. 라이브는 `v5`에 합치기 전까지 바뀌지 않는다(`public/`은 아직 옛 빌드본).

## 1. 시작 절차

```bash
git fetch origin && git checkout feat/design-architecture
git log --oneline -14        # 아래 §3 커밋이 보여야 한다
ls content | head            # 볼트 심볼릭 링크가 살아 있는지
```

1. `quartz.lock.json`의 로컬 플러그인 `resolved`가 이 Mac의 저장소 절대경로(CLAUDE.md: `/Users/haejun/blog`)와 같은지 확인한다. 다르면 **락파일을 먼저** 고친다(링크만 지우면 되살아난다).
2. **빌드·설치는 사용자에게 먼저 묻는다**(로컬 npm 실행을 원하지 않을 수 있다). 허락 뒤: `npx quartz plugin install` → `npx quartz build`. `npm run install-plugins`는 레거시라 쓰지 않는다.
3. 로컬 플러그인은 소스만 고치면 반영되지 않는다 — 해당 플러그인에서 `npm run build`(tsup). `plugins/_shared`를 고치면 가져다 쓰는 플러그인을 모두 재빌드(`grep -l _shared plugins/*/src -r`; tsconfig `rootDir: ".."`).
4. 빌드본 확인: `cd public && python3 -m http.server 8899`. 확장자 없는 URL은 404라 SPA 이동 시험은 `.html`을 풀어 주는 서버나 `npx quartz build --serve`로. 색은 transition 중 값이 중간값이라 테마는 **새로 로드**해서 잰다.
5. Windows에서 만든 시안 서버는 Mac에서도 돈다: `node docs/redesign/sian/server.mjs`(→ 주소가 출력됨, `/__sian/review/index.html`). 커밋된 `public/` 위에 시안을 덧입히므로 **구현 결과와 나란히 비교하는 기준**으로 쓴다. `stats-fixture.json`은 이번에 저장소로 옮겼다.

## 2. 읽을 순서

| 순서 | 파일 | 용도 |
|---|---|---|
| 1 | `CLAUDE.md`, `DESIGN-SYSTEM.md` §5 | 규칙·기각 기록(색·서체를 만지기 전 필독) |
| 2 | `docs/redesign/01-direction.md` | 진단 12개 문제, 결정 D1~D4, 단계 ①~⑥ |
| 3 | `02-ia-frame.md` | 기능 51행(옛 F01~F62 1:1 매핑), 폭별 프레임표, §5 구현 주의 |
| 4 | `03-home.md` `04-note.md` `05-lists.md` | 화면 규격 + **구현 대응표**(§5/§5/§6) — 작업 지시서 |
| 5 | `06-visual-review.md` | 시각 결정 D-1~D-4(§9), 반영 실측(§10), 히어로 인쇄 띠(§10.1) |
| 6 | `sian/*.css·js` | 구현 초안. 규격 문서의 대응표가 어디로 옮길지 적는다 |

## 3. 지금까지의 커밋(이미 끝난 것)

| 커밋 | 내용 |
|---|---|
| 0668a5e2 · 384dbbf6 | 01·02 문서, 와이어프레임, 본문 고정 3단 프레임 |
| 5508508e · 353eb2d9 | 홈·노트·전역 시안, 시안 결정 4건 |
| 88181014 | 목록 시안(Topics·폴더·Archive·태그·404) |
| c5b38181 · 294c7084 | 시각 재검증(06), D-1~D-4 결정 |
| 34b49b8c · bd582f4b | 결정을 시안 본체에 합침(144장 실측), 히어로를 블루 판 → 인쇄 띠 |
| 5969f3a5 | **R-09** DESIGN-SYSTEM 수치 정정 4건(소스 아님, 문서) |
| b7ae3a7b | **R-04** 다크 크림 잉크를 소스에 반영 |
| (이 커밋) | 이 문서, 시안 서버 통계 픽스처를 저장소로 이동 |

### R-04는 소스에만 들어갔고 **빌드로 검증하지 못했다**

`quartz.config.yaml` darkMode `dark #f2ecdf` · `darkgray #cdc6b8` · `gray #968f84`, `syntax.scss` 다크 `--syn-ink #f2ecdf`, `obsidian/theme/haejun-records.css`, `plugins/series-roadmap/obsidian/src/theme-map.css`. `node obsidian/theme/check.mjs`는 63건 일치. 계산한 대비는 전 면 AA(최저 hover 행 위 meta 4.91).
**Mac에서 할 일**: 빌드 후 computed style로 실측하고, 그 뒤 DESIGN-SYSTEM.md의 다크 팔레트 표(§3.1)·ink 행·§4.15·§4.17 다크 island 수치를 새 값으로 고친다(지금은 옛 값 그대로). series-roadmap Obsidian 미리보기는 `npm run build` + `npm run install-vault`와 Obsidian에서 플러그인 껐다 켜기가 필요하다.

## 4. 확정된 결정(되돌리지 말 것)

- **D1 본문 고정 3단**: 본문 672 고정·가운데. 패널은 들어갈 때만 나온다 — 우 TOC 1201px부터, 좌 CATALOG 1280px부터, 패널 폭 `min(280, 열폭−32)`. 패널 합÷본문 ≤ 0.83. (패널 고정 + 본문이 남는 폭을 먹는 방식은 1280에서 패널이 본문보다 넓어져 기각 — 31개 사이트 조사)
- **D2 홈**: 8:4 격자, 추천(리드 1 + 행) + 색인, 괘선 행. **D3**: 그래프는 우측 TOC 아래로, 작은 그림은 유지(머리의 확대 칩·⌘G 칩 그대로 — 버튼화는 번복). **D4**: About 페이지·탭은 만들되 원고 전엔 숨김. 글 끝 글쓴이 한 줄은 없다.
- **D-1** 영문 라벨을 Anton 대문자 도장으로(패널 라벨 4종은 **한 규칙** — CLAUDE.md 9번), 홈 히어로는 **인쇄 띠**(블루 판은 너무 튀어 기각). **D-2** 다크 크림 잉크. **D-3** 본문 `#` 절을 **빌드 때** 한 단 내림(원고는 그대로). **D-4** 블루 범위 유지 + Topics 섹션 이름을 링크로.
- 같이 가는 것: R-01 로고 굵기(Anton 400), R-02 제목 34px/900·절 22px 블루, R-06 Hahmlet 한글 서브셋, R-07 Hahmlet 굵기 400·700·900만·Mono는 숫자·날짜·코드·키에만.
- **하지 않는다**: 히어로에 브릭 한 점(브릭은 행위/CTA 축 — 역할 침범, 06 §9), 콜아웃 형태 변경(CLAUDE.md 8), 토픽 컬러 부활.

## 5. 작업 순서와 체크리스트

순서: **④ → ⑤(노트 → 홈 → 목록·404 → About)**. 각 항목의 "옮길 곳"은 규격 문서 구현 대응표를 따른다. 시안 CSS는 `sian/*.css`에서 값을 그대로 가져오되 `visual.css`의 토큰 블록만 `quartz.config.yaml`로 보낸다(새 hex를 `custom.scss`에 정의하지 말 것).

### ④ 고장 수리(결정과 무관, 먼저 해도 된다)

- [ ] 검색 강조 대비 1.15~3.45 → 4.5 이상
- [ ] `lateral-join` 콜아웃 글자 잘림
- [ ] 태블릿(≤1200)에서 본문 뒤에 나오는 목차 숨김 — 우측 단 자체는 숨기지 않는다(`.graph` 안 ⌘G 모달이 죽음)
- [ ] RSS가 폴더 페이지 10건뿐 → `content-index` `enableRSS` 끄고 노트만 작성일순으로 내는 로컬 emitter(`includeEmptyFiles: false`는 쓰지 않는다)
- [ ] 404에 상단 바(`byPageType."404"`의 `topbar: []` 제거). 404 HTML은 깊이와 무관해 상대 링크가 404로 간다 → 슬러그 `404`면 `/`로 시작하는 주소를 낸다(`global-nav`·로고·`footer` RSS)
- [ ] R-09 후속: DESIGN-SYSTEM 다크 수치 재측정(§3)

### ⑤-1 노트(04-note.md §5)

- [ ] 3단 격자(`custom.scss` §10.4, `#quartz-body:has(.note-specs)`, 1201~ `1fr · 42rem · 1fr`) + 패널 폭(§8.5) + 좌 1280 경계(§7). 집중 모드(§8.6)와 겹치지 않게 `:root:not([focus-mode])`로 감싼다. 좌측 단을 `display:none`으로 빼지 말 것(`.center`가 좌열로 빨려 듦)
- [ ] **D-3 제목 단계 내림**: 본문에 h1이 있는 노트만(h1 없는 5편 제외) 헤딩 태그를 한 단 내리는 로컬 transformer — TOC 생성 **전**, 마크다운→HTML 사이. `custom.scss` h1~h3 크기·밑줄이 현재 단계를 전제로 하니 같이 점검. Obsidian 미러 헤딩 크기도 맞춘다
- [ ] 패널 라벨 R-03(`custom.scss` §8 한 규칙: CATALOG·TOC·GRAPH·Backlinks·More in·Contents), 라벨엔 한글 금지(Anton에 한글 없음)
- [ ] `note-catalog`: `← All topics` 마크업 삭제, 혼자인 노트는 렌더하지 않음. `table-of-contents` `minEntries: 3`
- [ ] `topic-graph`를 우측 TOC 다음으로(작은 그림은 유지, `showPlate` 옵션 없음). 1201~1365에서 GRAPH 머리 주제명 숨김(높이 21)
- [ ] 접힌 목차 새 컴포넌트(`beforeBody` 40) + T 그래프 칩(**주의**: 업스트림 graph의 바깥 클릭 닫기 리스너가 칩 클릭을 받아 바로 닫는다 → `stopPropagation` 또는 `global-graph-icon` 클래스)
- [ ] `note-specs` 메타 줄(flex+클립, 조회 수 0 숨김은 `specsReaders.inline.ts`), `backlink-path` 서체
- [ ] 이어 읽기: 꺼 둔 `related-notes`를 고쳐 `afterBody` 35 — 규칙은 `wireframe/note.html`의 `moreIn`/02 §2.6(같은 폴더 가까운 작성일, 자신·같은 시리즈·Backlinks 제외, 최대 3행, 라벨은 가장 좁은 공통 폴더)
- [ ] (글쓴이 한 줄 N-12는 사용자 결정으로 삭제 — 만들지 않는다) 본문 건너뛰기 링크(상단 바 priority 10 앞, `main`으로, 클릭에서 `focus()`) + `main` 프레임 + 로고 h2 대체 컴포넌트

### ⑤-2 홈(03-home.md §5)

- [ ] `home-hero`: 인쇄 띠(`border-top 6px`·`border-bottom 1px` `--secondary`, 안 여백 12/13, 아래 20), 소개 한 줄(`hero-intro`, `aboutHref` 옵션), 칩 위 여백 24→14, `hero-meta`·`/api/stats` 호출 삭제(규모는 색인 머리로)
- [ ] `featured-notes` 8:4 격자 + 카드 면·그림자 삭제 → 괘선 행, 1200 이하 한 단. 홈 `beforeBody` 순서 히어로 → 추천 → 색인 → 최근 글
- [ ] `topic-grid` 머리 `Index` + 규모, **시리즈 4줄**(`*seriesTitles` + `_shared/series.ts`, 새 편 순, 링크는 첫 편). `recent-notes-index` 6행·작성일·`Revised` 칩 삭제, `recentExcludeCount`와 행 수 일치

### ⑤-3 목록·404(05-lists.md §6)

- [ ] 목록 한 단 960(`custom.scss` 새 절 또는 로컬 프레임 `list` — 프레임이 빈 사이드바 DOM도 없앤다), 404는 672 + 홈 링크 44px
- [ ] `topics-page` `h2`를 폴더 링크로(D-4), `archive-page` 연도 칩 nav + `id="y{연도}"`, 행 `min-height:44px`·`minmax(0,1fr)`, 연도 머리를 도장으로. folder-listing 행·스타일을 고치면 **`tag-listing`도 재빌드**
- [ ] `seriesIntros`(앵커 `&seriesIntros`) 옵션 → `.tp-desc`. **값 4개는 원고(사용자)** — 값이 없으면 `<span>`을 내지 않는다

### ⑤-4 전역

- [ ] 푸터 콜로폰 2줄(`sian/shell.js`·`shell.css`: 위 줄 레이블 이름 Anton 도장 + GitHub↗·LinkedIn↗·RSS 누름 영역, 아래 줄 © 2026 Haejun Hyun + Built with Obsidian + Quartz, 점선 구분), 상단 바 소셜 숨김 + `margin-left:auto`, 모바일 탭 44px(`padding-block:0`), `custom.scss` §10.5의 `margin-left:-12px` 삭제
- [ ] About 탭·링크는 `ABOUT_READY=false` 상태 유지(원고 전). 원고가 생기면 About 노트(`unlisted: true` 또는 가상 페이지)를 만들고 숨김을 푼다(02 §5의 트레이드오프 참고)
- [ ] 쓰지 않는 플러그인 끄기(`canvas-page`·`bases-page`·`excalidraw`·`encrypted-pages`) — 볼트에 해당 파일이 생길 계획이 없는지 **먼저 확인**. `note-properties`는 유지
- [ ] R-06 Hahmlet 한글 서브셋(사이트 사용 글자 852자 기준, 자체 호스팅): 지금 첫 방문 635~937KB 중 Hahmlet이 437~611KB

## 6. 완료 기준(빌드본에서 실측)

시안 때 쓴 기준과 같다. 모두 computed style/스크린샷으로 확인한다.

| 항목 | 기준 |
|---|---|
| 프레임 | 1920/1440/1366: 280·672·280(0.83), 1280: 240·672·240(0.71), 1201: 우 200만(0.30), ≤1200: 패널 없음, 390: 본문 358. 본문 중심 = 화면 중심(차이 0) |
| 목록·404 | 목록 960, About·404 672 |
| 홈 첫 화면 | 1440×900: 추천 제목 4 + 색인 11줄, 1280×720: 추천 3 + 주제 7. 히어로 하단 367(390폭 384). 첫 화면 유채색 ≈1.7%(라이트)/1.8%(다크) |
| 대비 | 텍스트 전부 AA 4.5(장식 `❯`·악보 글리프만 예외), 큰 글씨 3.0 |
| 안정성 | 가로 넘침 0, 겹침 0, 콘솔 오류 0, SPA 이동 뒤 값이 직접 진입과 같음 |
| 접근성 | 본문까지 Tab 1회(건너뛰기), 집중 모드(⌘\ 본문 896)·⌘G 정상, 모바일 터치 44px |
| 폰트 | Hahmlet 없는 굵기(600·620·800) 요청 0, Anton으로 그린 한글 0 |
| 성능 | 폰트 전송량이 서브셋 전보다 줄어든다(전/후 수치를 DESIGN-SYSTEM에 적는다) |

## 7. 이 저장소에 없는 것(주의)

- `.omc/`는 gitignore라 **Mac에 오지 않는다.** 조사 원자료(`01-audit`~`04-techblogs`, `frame/`, `merge/`, 시안 측정 스크립트 `audit/cdp.mjs`·`merge/area.js`·`hero/variants.mjs`)는 Windows PC에만 있다. 와이어프레임용 `wireframe/kit/shoot.mjs`·`cdp.mjs`(Chrome CDP 촬영·넘침·겹침 검사)는 저장소에 있다. 결론은 01~06 문서에 들어 있어 구현에는 문서만으로 충분하다. 144장 실측을 똑같이 재현하려면 측정 스크립트를 다시 만들거나 PC에서 파일을 가져온다.
- 와이어프레임의 `wireframe/kit/data.js`는 `.omc`의 `notes.json`에서 생성한 것이 커밋돼 있다(재생성은 `build-data.py`가 notes.json을 요구). 시안 서버는 이 커밋본만으로 돈다.
- 시안의 GA·GoatCounter·giscus는 서버가 제거한다. 분석 스크립트를 로컬에서 켜지 말 것.

## 8. 함정 모음(이번에 부딪힌 것)

- 노트 격자 선택자가 검색 결과 미리보기 안의 노트 마크업까지 잡으면 목록 화면이 3단이 된다 → `#quartz-body:has(> .center > .page-header .note-specs)`로 좁혔다.
- 스크롤은 `pre`가 아니라 `pre > code`에서 난다. 노트 22편·코드 33개가 672를 넘는다(760이면 20개 해결) — 본문 폭은 672 유지로 결정했으므로 가로 스크롤은 코드 안에서만 허용.
- 좌측 단은 `display:none` 금지(`.center`가 좌열로 빨려 듦), 우측 단도 금지(`.graph` 안 ⌘G 모달이 죽음). 건너뛰기 링크가 가는 `#sian-main`만 포커스 아웃라인을 끈다.
- 로고 h2·`main` 태그는 설정·CSS로 못 바꾼다 — 로컬 컴포넌트·프레임(`quartz.frames`)으로 푼다(02 §5). 코어(`quartz/`)는 `styles/custom.scss`·`syntax.scss` 외 수정 금지.
- Windows Git Bash에서 `sass ... /dev/null`은 `nul` 파일을 만든다(Mac은 무관).
- 플러그인 옵션이 설정에 있어도 런타임이 소비한다는 보장은 없다 — 새 옵션(`aboutHref`, `seriesIntros`)은 grep으로 소비 지점을 확인하고, 새 의존성은 `node -e "await import(dist)"`로 로드 확인.

## 9. 끝낼 때(⑥)

1. 결정과 현재 상태를 `DESIGN-SYSTEM.md`(색·서체·§4 컴포넌트·기각 기록)와 `CLAUDE.md`(문서 지도·플러그인 서술)에 **현재형으로** 합친다. 경위는 쓰지 않는다(git이 갖는다).
2. `docs/redesign/` 폴더(이 파일 포함)를 삭제한다.
3. `public/`을 갱신해 커밋한다 — 이것이 없으면 라이브에 반영되지 않는다.
4. `v5`로 합치기 전 마지막으로 완료 기준(§6)을 빌드본에서 한 번 더 잰다.
5. 라이브 영향이 큰 변경이니 PR로 올려 리뷰를 받는다.
