# 04 · 노트 화면 규격 (시안)

> 상태: 시안(2026-12-22). [02-ia-frame.md](02-ia-frame.md) §2.4 N-01~N-19 · §2.6 · §2.7 · §3 · §4.2 · §4.3과 와이어 `wireframe/note.html`을 실제 빌드본 위에 덧입혔다.
> 시안 파일: `sian/note.css` · `sian/note.js` + 시각 결정 `sian/visual.css`(06 §9). 측정: `.omc/research/design/sian/note/`(배치), 반영 뒤 재실측 `sian/merge/`.
> 찍은 노트: 긴 글 `programming/postgresql/lateral-join`(목차 21) · 최다 방문 `finance-property/real-estate/address-pnu` · 시리즈 `data-engineering/infra/docker/docker-compose` · 짧은 글 `programming/postgresql/db-size`(목차 2) · 폴더에 혼자 `finance-property/finance/banking-basics`.

## 1. 배치 실측

격자는 `minmax(0,1fr) · minmax(0,42rem) · minmax(0,1fr)`, `column-gap: 0`. 패널은 남는 칸 안에 간격 32를 두고 폭 `min(280px, 100% − 2rem)`(border-box).
좌 이웃 글은 1280 이상, 우 목차는 1201 이상. 1200 이하는 한 단(본문 최대 672)이다. 라이트·다크 같은 값.

| 화면 | 좌 | 본문(left / 폭) | 우 | 패널 합 ÷ 본문 | 본문 중심 − 화면 중심 |
| --- | --- | --- | --- | --- | --- |
| 1920×1080 | 280 | 624 / 672 | 280 | 0.83 | 0 |
| 1440×900 | 280 | 384 / 672 | 280 | 0.83 | 0 |
| 1280×720 | 240 | 304 / 672 | 240 | 0.71 | 0 |
| 1201×800 | 없음 | 265 / 672 | 201 | 0.30 | 0 |
| 820×1180 | 없음 | 74 / 672 | 접힘 | 0 | 0 |
| 390×844 | 없음 | 16 / 358 | 접힘 | 0 | 0 |

- 02 §3 표와 모든 폭에서 같다. 폴더에 혼자인 노트는 좌가 비어 0.42(1440)·0.36(1280). 시각 결정 반영(제목 34px) 뒤에도 6폭 × 5편 × 2테마 모두 같은 값이다(제목 상자 높이 43).
- 가로 넘침 0, 텍스트 겹침 0, 덧입힌 코드의 콘솔 오류 0(5편 × 6폭 × 2테마). 390의 메타 줄이 왼쪽 −1.5em으로 나가는 것은 N-03 클립(의도)이다. 390의 긴 글에서 넘치는 `P·STRONG·UL`은 본문 콜아웃 안 요소(N-16 기존 문제)다.
- 1280×720 긴 글: 우측 섬은 넘치지 않고 TOC 접기(`toc-fold`)가 켜진다. GRAPH 머리 높이가 접기 판정에 포함된다(그래프를 옮긴 뒤 `resize`를 한 번 보낸다).

## 2. 요소 규격

| ID | 요소 | 서체 · 크기 · 색 | 간격 · 상태 |
| --- | --- | --- | --- |
| N-01~02 | 경로 · 제목 | 경로 본문 서체 11.2px(Mono에서 바꿈) `--gray`. 제목 Hahmlet **34px 900** 행간 1.25 `--dark`(R-02) | |
| R-02 | 본문 절(원고 `#`) | 본문에 h1이 있는 노트만 한 단 내린 모양: h1 → 22px 700 `--secondary` + 아래 1.5px `--lightgray` 괘선, h2 → 19px `--dark`, h3 → 17px `--dark` | h1 위 35 아래 13, h2 위 24 아래 8. 96/101편이 해당 |
| N-03 | 메타 줄 | 본문 서체 12px `--gray`, 날짜 `<time>`만 `--codeFont`, 구분자 `·` | flex-wrap. 모든 항목 앞에 폭 1.5em 구분자를 달고 `margin-left: −1.5em` + `clip-path`로 왼쪽 한 칸을 잘라 줄 앞 `·`를 감춘다(포커스 링 4px은 남김). 조회 수 0이면 `hidden`(실패 시 숨김은 기존) |
| N-04 | 시리즈 상자 | 그대로 | |
| 라벨 | 패널 4종 + `More in` · `Contents` | **라벨 도장 한 규칙**(R-03): Anton .95rem 400 대문자 자간 .07em, 색은 지금 그대로(`--darkgray`). CATALOG · TOC · GRAPH · BACKLINKS · MORE IN … · CONTENTS | 라벨에 한글 금지(Anton에 한글 없음) |
| N-05 | 우 TOC | 항목 Hahmlet 12.8px **700**(600 요청 정리) `--gray`, 현재 절 `--secondary` | 항목 3개 이하면 숨김 |
| N-06 | 접힌 목차 `Contents (N)` | 라벨 도장 `--darkgray`, 개수 `--codeFont` 12px `--gray`, 항목은 TOC와 같은 규칙 | 1200 이하만. `<details>`, 높이 44, 위아래 1px `--lightgray`, 위 여백 24. 펼치면 목록이 같은 자리에서 늘어난다 |
| N-07 | CATALOG | ±2편 창, 항목 Hahmlet 700. 경로 · `All N notes →`는 본문 서체(Mono에서 바꿈) | 1280 미만 숨김, 폴더에 혼자면 숨김, `← All topics` 줄은 뺀다 |
| N-08 | GRAPH 머리 | 라벨 규칙 그대로 + 주제명 11.5px `--gray`, 칩 2개(확대 · `⌘G`) | 데스크톱: 우측 섬 TOC 아래, 위 1px `--lightgray` + 12. 칸이 좁으면 칩이 다음 줄로 내려간다(1201·긴 주제명). 작은 판 `.topic-graph-box`는 숨김. TOC가 없으면 머리 한 줄만. T: 접힌 목차 줄 오른쪽 끝(같은 칩). M: 없음 |
| N-09 | 시리즈 페이저 | 그대로 | |
| N-10 | `More in <폴더>` | 라벨 도장, `All N notes →` 본문 12px `--secondary`; 행 제목 Hahmlet 14px 700 `--secondary`, 요약 12.8px 400 `--gray` 한 줄 말줄임, 다른 폴더면 경로 본문 11px `--gray` | 위 48 + 1px 선 + 20, 행 간격 12, 최대 3행. 후보 없으면 블록째 없음 |
| N-11 | Backlinks | 항목 Hahmlet 700, 행 경로 본문 서체 11px(Mono에서 바꿈) | |
| N-12 | 글쓴이 한 줄 | 14px `--darkgray`, 이름 700 `--dark`, `About →` `--secondary` | 위 48 + 선 + 20. 댓글 바로 앞 |
| N-13 | 댓글 | giscus 그대로(시안에선 점선 자리) | |
| N-14 | 집중 모드 | 그대로 | 켜면 시안 격자 규칙이 모두 빠진다(`:root:not([focus-mode])`), GRAPH 머리 숨김 |
| G-06 | 본문 건너뛰기 | `--headerFont` 14px `--secondary` on `--light`, 1px `--secondary` 테두리 | 첫 Tab에 왼쪽 위에 나타남. Enter → `article`(tabindex −1)로 포커스 |

글 끝 순서(실측): `series-pager → More in → Backlinks → 글쓴이 → 댓글`. 시리즈가 아니면 `More in`부터.
N-15~N-19는 화면 배치가 바뀌지 않아 시안에서 건드리지 않았다(§5).

## 3. 상태

- hover: 이어 읽기 제목 `--tertiary`(Backlinks와 같음), 칩 글자·테두리 `--secondary`, 접힌 목차 항목 `--secondary`.
- focus: 칩·summary 2px `--secondary` 외곽선. 확대 창을 닫으면 연 버튼(우측 머리든 접힌 목차 줄이든)으로 포커스가 돌아온다(실측).
- 빈 값: 목차 ≤3 → 우 TOC · 접힌 목차 · T 그래프 칩 모두 없음. 이어 읽기 후보 없음 → 블록 없음. 조회 수 0·실패 → 항목과 그 앞 `·` 없음.
- JS 없음: 시안은 JS로 만들었지만 구현은 접힌 목차 · 이어 읽기 · 글쓴이 한 줄을 서버 렌더 컴포넌트로 낸다(§5). 그러면 `<details>`라 JS 없이도 펼친다.

## 4. 대비(computed style, 배경은 실제 조상 배경)

다크는 크림 잉크(R-04: `--dark` #f2ecdf · `--darkgray` #cdc6b8 · `--gray` #968f84) 반영 값. 라이트는 반영 전과 같다.

| 요소 | 라이트 | 다크 |
| --- | --- | --- |
| 제목 · 본문 h2 · h3 (`--dark`) | 16.41 | 15.65 |
| 본문 h1 절(`--secondary`) · 현재 절 · All N notes · 이어 읽기 제목 | 6.50 | 8.00 |
| Contents · More in 라벨 · 글쓴이 문장 (`--darkgray`) | 10.51 | 10.85 |
| 메타 줄 · 구분자 · Contents 개수 · 이어 읽기 요약 · 경로 (`--gray`) | 5.52 | 5.76 |
| 패널 라벨 CATALOG · TOC · GRAPH (island) | 9.85 | 11.29 |
| CATALOG 경로 · 항목 · GRAPH 주제명 · 칩 (island `--gray`) | 5.17 | 5.99 |
| CATALOG 현재 항목 · TOC 현재 절 (island `--secondary`) | 6.09 | 8.33 |
| 코드 기본 잉크(코드 배경 기준, `--syn-ink` = `--dark`) | 그대로 | 14.66 |
| 건너뛰기 링크(`--secondary` on `--light`) | 6.50 | 8.00 |

모두 AA 4.5 이상. 장식으로 뺀 것: breadcrumb 구분자 `❯`(1.25 / 1.24, R-10). 최저 텍스트는 코드 주석(라이트 4.63 · 다크 4.75, 코드 배경 기준 — 기존 값).

## 5. 구현 대응표

| 요소 | 옮길 곳 | 할 일 |
| --- | --- | --- |
| R-02 · D-3 절 단계 | **빌드 단계**: 본문에 h1이 있는 노트만 헤딩 레벨을 한 단 내리는 로컬 transformer(마크다운 → HTML 사이, TOC 생성 전). 시안은 CSS(`:has(> h1)`)로 같은 모양만 낸다 — 구현에선 CSS 대신 태그가 h2~h4가 되고 TOC·앵커도 따른다 | 제목 34/900은 `custom.scss` §1, 절 크기는 기존 h2 22 · h3 19 · h4 17 규칙을 그대로 받는다. Obsidian 미러 헤딩 크기도 맞춘다 |
| R-03 패널 라벨 | `custom.scss` §8 한 규칙 | CATALOG · TOC · GRAPH · Backlinks(+ More in · Contents) 서체만 Anton으로. 플러그인별로 나누지 않는다(CLAUDE.md 9) |
| R-07 Mono 범위 | `note-specs` · `note-catalog` · `custom.scss` §7(backlink-path) | 메타 줄 · 경로 · `All N` · breadcrumb을 본문 서체로, `<time>` · 키(⌘G) · 개수 괄호만 Mono. Hahmlet 600 요청은 700으로 |
| 3단 격자 | `custom.scss` §10.4 | 노트(`#quartz-body:has(.note-specs)`)에 1201~ `1fr · 42rem · 1fr`, `column-gap: 0`, `.center { grid-column: 2; grid-row: 2 / 4 }`. 1200 이하 한 단(모바일 areas 재사용, `.center { grid-area: grid-center }`). 집중 모드 규칙(§8.6)과 겹치지 않게 `:root:not([focus-mode])`로 감싼다 |
| 패널 폭 | `custom.scss` §8.5 | 섬에 `box-sizing: border-box; width: min(280px, 100% − 2rem)`, 좌 `justify-self: end`, 우 `start`, 바깥 여백 2rem. 지금의 `margin-inline 1rem`은 지운다 |
| 좌측 1280 경계 | `custom.scss` §7 | `@media (max-width: 1279px)` 좌측 단 숨김. 혼자인 노트는 `note-catalog`가 아예 렌더하지 않게(플러그인 옵션 또는 조건) |
| `← All topics` | `plugins/note-catalog` | 링크를 뺀다(CSS 숨김보다 마크업 삭제 — Tab 1회 줄어든다) |
| GRAPH를 우측으로 | `quartz.config.yaml` 레이아웃 | `topic-graph`를 `right` 사이드바 TOC 다음 priority로. 작은 판은 `plugins/topic-graph`에 `showPlate: false` 옵션(또는 custom.scss 숨김). `tg-overflow`는 판이 없으면 필요 없다. 스크립트의 1201 숫자는 그대로 맞다 |
| 목차 최소 항목 | `table-of-contents` | `minEntries: 3`(02 §5) |
| 1200 이하 TOC 숨김 | `custom.scss` §8 | 지금 태블릿에서 본문 뒤에 나오는 TOC를 `@media (max-width: 1200px)`로 숨긴다. 주의: 우측 단 자체는 숨기지 말 것 — `.graph` 안의 ⌘G 전역 모달이 죽는다 |
| 접힌 목차 | 새 로컬 컴포넌트(`beforeBody` 40) | TOC 데이터(`fileData.toc`)로 `<details>`를 서버 렌더, CSS로 1200 이하만. T 칩은 `topic-graph`의 확대·⌘G를 부른다(아래 주의) |
| T 그래프 칩 | 위 컴포넌트 + `topic-graph` 스크립트 | 주의: 칩 클릭을 업스트림 graph의 "바깥 클릭이면 닫기" 리스너가 받아 바로 닫는다 — `stopPropagation`하거나 칩에 `global-graph-icon` 클래스를 단다. 확대 칩은 `topic-graph`가 여러 `.topic-graph-expand`를 바인딩하게 고치는 편이 깔끔하다 |
| 메타 줄 | `plugins/note-specs` scss | §2 N-03의 flex + 클립 규칙. 조회 수 0 숨김은 `specsReaders.inline.ts`에서 `n === 0 → row.hidden = true` |
| 이어 읽기 | `plugins/related-notes`(꺼짐)를 고쳐 `afterBody` 35 | §2.6 규칙 = 와이어 `moreIn` 함수. Backlinks 제외는 `allFiles`의 링크로. 라벨·`All N`은 뽑힌 글의 가장 좁은 공통 폴더 |
| 글쓴이 한 줄 | 새 작은 컴포넌트(`afterBody`, 댓글 앞) 또는 `footer` 플러그인 옵션 | 문장은 원고 필요(시안은 와이어 문구) |
| 본문 건너뛰기 | 새 컴포넌트(상단 바 priority 10 앞) | G-06. `article`이 아니라 G-15의 `main`으로 보내는 것이 맞다. SPA 라우터가 해시 이동 때 포커스를 안 옮기므로 클릭에서 `focus()` |
| 댓글 자리 | — | 시안 전용(점선). 구현에서 버린다 |

## 6. 판정

- 패널 합 ÷ 본문: 0.83(1440~) · 0.71(1280) · 0.30(1201) · 0(≤1200). 지금 0.90 · 1.07 · 1 넘음에서 내려갔다.
- 본문 중심 = 화면 중심: 6폭 × 5편 × 2테마 모두 차이 0px.
- Tab으로 본문까지(지금 32~70): 건너뛰기 링크로 **1회**(+Enter). 건너뛰기 없이 본문 단(경로)까지 1440·1280에서 11~19회, 820에서 10회, 390에서 8회. 본문 첫 링크까지는 15~26회(시리즈 상자 링크 포함).
- 집중 모드: 1440 · 1280 · 1201에서 켜면 본문 896 가운데(차이 0), 좌측 `visibility: hidden`, GRAPH 숨김, 레일은 본문 오른쪽 +49. 끄면 672 3단으로 돌아온다.
- 그래프: 데스크톱 우측 머리와 T 접힌 목차 줄 칩 둘 다 확대 창 · ⌘G 전역 그래프가 열린다. Esc로 닫으면 연 칩으로 포커스 복귀.

## 7. 결정(2026-12-22)

1. 우측 칸이 280보다 좁은 1201~1365에서는 GRAPH 머리의 주제명을 숨겨 한 줄로 둔다(실측 높이 21). 주제명은 확대 창 제목에 있다.
2. 글쓴이 한 줄은 홈 설명문(`summary-description`의 `fallbackDescriptions.index`)을 그대로 쓴다. 문장은 한 곳에서만 관리한다. About 원고 전에는 `About →`를 숨긴다.
3. 조회 수 자리의 `min-width: 13ch`는 둔다(값이 들어올 때 뒤 항목이 밀리지 않게 하는 지금 규칙).
4. 이어 읽기의 경로 줄은 둔다(넓힌 행이 어느 폴더에서 왔는지 알려 준다).
