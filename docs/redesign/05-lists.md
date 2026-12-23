# 05 목록 · 404 시안 규격

시안: `docs/redesign/sian/lists.css` · `lists.js` + 시각 결정 `visual.css` · `visual.js`(06 §9, 빌드본 위 덧입힘). 정본: 02 §2.3 L-01~L-07, G-09, §3, §4.4. 와이어: `wireframe/topics·folder·archive·tag·404.html`.
대상: `/topics`, 폴더(`/programming`, `/data-engineering`, 중첩 `/programming/python`), `/archive`, `/tags/postgresql`, `/tags`, 404(`/nothing`, `/programming/python/nothing/deeper`).
실측: `.omc/research/design/sian/lists/`(`measure.json` 108장, `interact.json`, `contrast.json`, `shots/`). 반영 뒤 재실측 `sian/merge/`(Topics · 폴더 2 · Archive · 태그 · 404 × 6폭 × 2테마).

## 1. 배치 실측

목록은 한 단, 최대 960, 가운데. 좌우 빈 사이드바 단(320 · 320)을 걷는다. 404는 한 단, 최대 672, 가운데. 상단 바는 지금 그대로 페이지 폭이다.

| 화면 폭 | 목록 단 (지금 → 시안) | 단 왼쪽 | 404 단 | 첫 화면 행 수 Topics / 폴더 python / Archive / 태그 (반영 전 → 후) |
| --- | --- | --- | --- | --- |
| 1920 | 726 → **960** | 480 | 672 @624 | 8→9 / 10→9 / 17 / 13 |
| 1440 | 726 → **960** | 240 | 672 @384 | 7 / 7 / 13→12 / 10 |
| 1280 | 566 → **960** | 160 | 672 @304 | 4 / 5 / 9→8 / 7 |
| 1201 | 약 490 → **960** | 121 | 672 @265 | 5 / 6 / 10 / 9→8 |
| 820 | 431 → **756** | 32 | 672 @74 | 9 / 10 / 19 / 14 |
| 390 | 358 → 358 | 16 | 358 | 2→3 / 4→3 / 8 / 6 |

- 반영 뒤 첫 화면 행 수는 ±1 안에서 움직인다(제목 34px · 라벨 · 서체 교체가 겹쳐 원인은 나누어 재지 않았다).
- 푸터도 같은 폭(960 · 756 · 358, 404는 672)으로 단에 맞춘다. 푸터는 콜로폰 2줄(02 G-07: 위 레이블 이름 + GitHub↗ · LinkedIn↗ · RSS, 아래 `© 2026 Haejun Hyun` + `Built with Obsidian + Quartz`, 점선 구분)이고 404에서도 같다.
- 가로 넘침 · 화면 밖 요소 0, 덧입힌 코드의 콘솔 오류 0(6폭 × 2테마 × 9쪽 = 108장). 반영 뒤(6쪽 × 6폭 × 2테마)도 넘침 · 텍스트 겹침 · 오류 0.
- 첫 화면에 보이는 것: 1201 이상은 제목 · 메타 · 칩 · 첫 섹션(Topics는 Programming 2행 + Data Engineering 머리). 390은 Topics 칩 7개가 4줄이라 첫 화면이 제목 · 칩 · Programming 2행에서 끝난다(지금과 같음).

### 행 길이 (판정: 960)

| 쪽 | 제목 칸 960 / 756 | 요약 칸 | 요약 한 줄 글자 수(전각) | 말줄임된 요약 960 / 756 |
| --- | --- | --- | --- | --- |
| Topics | 750 / 546 | 833 / 629 | 63 / 48 | 0 / 0 |
| 폴더 python | 833 / 629 | 833 / 629 | 63 / 48 | 3 / 6 (30개 중) |
| 태그 postgresql | 833 / 629 | 833 / 629 | 63 / 48 | 2 / 3 (15개 중) |
| Archive | 773 / 569 | — | — | — |

행은 훑어보는 한 줄이라 63자는 길지 않다. 제목은 대부분 짧아 960에서는 제목 칸 오른쪽이 비지만, 끝 열(날짜 · 주제 · `N편부터 →`)이 행 오른쪽 끝에 붙어 눈이 따라간다.

## 2. 요소

행 모양(folder-listing 행 문법: 메타 열 │ 제목 열 │ 끝 열 + 요약 줄)은 바꾸지 않았다. 바꾼 것만 적는다.

| 요소 | 규칙 | 서체 · 크기 · 색 변수 | 간격 · 크기 |
| --- | --- | --- | --- |
| 목록 단 | `grid-template: topbar / center / footer`, 사이드바 숨김 | — | `max-width: 60rem`(960), 가운데 |
| 쪽 제목 | R-02 | Hahmlet 34px 900 `--dark` | 행간 1.25 |
| D-4 Topics 섹션 이름 | `h2` 안에 주제 폴더 링크. 옆 `주제 열기 →`(`.tp-open`)는 없앤다(링크 하나 · 접근성 이름 = 주제 이름) | Hahmlet 1.15rem 700 `--secondary` + 본문 링크 밑줄(1px, offset .22em, hover 2px) | 누름 44(음수 margin-block으로 줄 높이 그대로) |
| R-03 Archive 라벨 | `Popular`와 연도 머리(2026 …) | 라벨 도장 Anton 1.05rem 400 대문자 .07em, 보조 `last 30 days`는 본문 서체 | 그대로 |
| R-07 낱말 메타 | `N notes`(`.tp-count` · `.tp-kind`) · 쪽 메타 · Archive 주제 · `Revised` · 폴더 `fi-meta` · breadcrumb | 본문 서체, 크기 · 색 그대로. 날짜 · 순위 · 개수 칩 숫자 · `<time>`은 Mono | — |
| R-07 굵기 | 행 제목 `.tp-title` · `.fi-title` · `.archive-page-title` 620 → 700, 칩 개수 · `N편부터 →` 600 → 700 | Hahmlet은 실린 400 · 700 · 900만 | 그려지는 모양은 같다 |
| L-02 시리즈 소개 줄 | 설정값이 없으면 그리지 않는다. 지금 들어 있는 "1편 제목" 줄은 숨긴다. 시안은 `?demo`일 때만 자리 문구 | `.tp-desc` 그대로: 본문체 0.82rem(13.1px) `--darkgray` | 그대로 |
| L-05 연도 칩 | Topics 칩(`.tp-jump`, L-03) 부품 그대로. 연도 · 그 해 편 수. 누르면 `#y2026` 섹션으로 | 헤딩체 700 0.9rem `--secondary`, 수 600 `--gray`(호버 `--darkgray`) | 높이 36, 600 이하 44. 메타 바로 아래(`.archive-page-sub` 아래 여백 0 + 칩 0.75rem) |
| L-05 Archive 행 | 최소 높이 44, 열 `6rem minmax(0,1fr) auto`(600 이하 `6rem minmax(0,1fr)`, 인기 글은 `1.6rem minmax(0,1fr) auto`), 제목 `overflow-wrap: anywhere` | 그대로 | 그대로 |
| L-06 인기 글 | 그대로(Archive 맨 위, 칩 아래) | — | 칩과 1.5rem |
| G-09 404 상단 바 | 다른 쪽과 같은 상단 바(로고 · 탭 · 검색 · 테마). 현재 탭 표시 없음. 모든 링크는 `/`로 시작 | 상단 바 그대로 | 그대로 |
| G-09 404 본문 | 문구는 코어 그대로. `Return to Homepage` 누름 높이 44 | 그대로 | 단 672 |

## 3. 상태

| 상태 | 처리 | 확인 |
| --- | --- | --- |
| 칩 호버 · 포커스 | Topics 칩과 같음(배경 accent 16%, 포커스 2px `--secondary` 테두리) | 부품 재사용 |
| 칩 누름 | 해시 이동, 연도 머리가 상단 바 아래(`scroll-padding-top`)에 온다 | `#y2024` 머리 top 91 (상단 바 68 아래) |
| 시리즈 소개 값 없음 | 줄을 그리지 않는다. 행 높이는 메타 · 제목 한 줄 | `?demo` 없이 보이는 소개 줄 0, `?demo` 4 |
| JS 없음 | 목록 단 · 소개 줄 숨김 · Archive 행 규칙은 CSS라 그대로. 시안의 연도 칩과 404 상단 바는 JS로 그리지만, 구현은 빌드 시점 HTML이라 JS와 무관하다(§5) | — |
| 404 직접 진입(깊은 주소) | 로고 `/`, Home `/`, Topics `/topics`, Archive `/archive`, 푸터 RSS `/index.xml` | `interact.json` |
| 404 검색 · 테마 | 검색 열림 · 결과 주소가 `/`로 시작(`/data-engineering/...`), 테마 한 번 누르면 한 번 바뀜 | 직접 진입 · SPA 진입 둘 다 |
| 목록 → 없는 주소(SPA) | 404에도 상단 바 1개, 탭 주소 맞음 | `spa404` |
| 404 → Topics 탭(SPA) | 목록 단 960으로 돌아옴, 상단 바 1개 | `afterTab` |
| apply 재호출 | 연도 칩 1벌 | `archiveChipNavs: 1` |

## 4. 대비 (반투명 배경은 합성해서 잼, 1440 반영 뒤)

다크는 크림 잉크(R-04) 반영 값. 라이트는 반영 전과 같다.

| 요소 | 크기 | 라이트 | 다크 |
| --- | --- | --- | --- |
| 연도 · 토픽 칩 글자 `--secondary` / 칩 배경 8% | 14.4 | 5.78 | 7.08 |
| 칩 수 `--gray` / 칩 배경 8% | 14.4 | 4.91 | 5.09 |
| 칩 호버: 수 `--darkgray` / 배경 16% (수계산) | 14.4 | 8.28 | 8.22 |
| 행 메타(날짜 · 주제 · Revised · N notes) `--gray` / 짝수행 3.5% | 11.2~11.5 | 5.25 | 5.48 |
| 같은 글자 / 행 호버 10% (수계산) | 11.2~11.5 | 4.76 | 4.90 |
| 행 제목 `--dark` / 짝수행 | 17 | 15.60 | 14.90 |
| 행 소개 `.tp-desc` `--darkgray` / 짝수행 | 13.1 | 9.99 | 10.33 |
| Topics 섹션 링크 · `N편부터 →` `--secondary` | 18.4 · 13.1 | 6.50 · 6.18 | 8.00 · 7.62 |
| 쪽 제목 · 404 문구 | 34 · 17 | 16.41 · 10.51 | 15.65 · 10.85 |
| 404 로고 · 홈 링크 `--secondary` | 21 · 16 | 6.50 | 8.00 |
| 쪽 메타 · 검색 버튼 · 푸터 `--gray` | 12.8~17 | 5.52 | 5.76 |

모두 4.5 이상. 장식으로 뺀 것: breadcrumb `❯`(1.25 / 1.24). 다크 `--gray`가 행 호버 위에서 4.54 → 4.90으로 여유가 생겼다(DESIGN-SYSTEM §3.1의 병목).

## 5. 판정 결과

| 판정 | 결과 |
| --- | --- |
| 960에서 행 길이 | 요약 한 줄 63자, 말줄임 0~3건(§1) |
| 820에서 Archive 주제명 넘침 | 0(라이트 · 다크). 제목 · 주제 칸이 넘치는 행 0 |
| 390에서 누름 높이 44 | 목록 행 · 칩 · 섹션 `열기 →` · 404 홈 링크 모두 44 이상. 남은 44 미만: 상단 바 로고 28 · 탭 33(G-02, 전역), breadcrumb 14(02 §2.8 백로그) |
| Archive 행 최소 높이 | 44(지금 41) — 전 폭 |

## 6. 구현 대응표

| 시안 | 옮길 곳 | 메모 |
| --- | --- | --- |
| D-4 섹션 링크 | `plugins/topics-page` `TopicsContent.tsx` | `h2`에 `<a href={폴더}>`를 넣고 `.tp-open` 마크업을 지운다. 밑줄은 `custom.scss` 본문 링크 규칙이 받는다(Topics 본문이 `article` 안). 44 누름은 scss |
| R-03 · R-07 | `archive-page` · `topics-page` · `folder-listing`(+ `tag-listing` 재빌드) scss | 라벨 서체 · 낱말 메타 서체 · 굵기 700 정리 |
| 목록 한 단 960 | `custom.scss` 새 절 "목록 프레임": `#quartz-body:has(> .center :is(.topics-index, .archive-page-content, .page-listing))` 격자 교체 + `.center` · `footer` 60rem 가운데. 또는 로컬 프레임 `list`를 `byPageType`의 folder · tag · topics · archive에 지정 | 사이드바는 이미 비어 있다(`right: []`, 좌측은 빈 `desktop-only` 2개). 프레임으로 가면 빈 사이드바 DOM도 사라진다. 노트 3단(04)의 `:has(.note-specs)`와 겹치지 않는다 |
| L-02 소개 줄 | `quartz.config.yaml` `folder-listing` 옵션에 `seriesIntros`(앵커 `&seriesIntros`, 키는 `seriesTitles`와 같은 시리즈 id) → `topics-page`가 `*seriesIntros`로 받아 `.tp-desc`에 넣고, 값이 없으면 `<span>`을 내지 않는다 | `TopicsContent.tsx:43`의 "첫 편 제목" 줄을 지운다. Obsidian 미리보기 기본값(`series-roadmap/obsidian`)은 소개 줄을 쓰지 않아 무관 |
| L-05 연도 칩 | `plugins/archive-page` `ArchiveContent.tsx`: `archive-page-sub` 아래에 칩 `nav`, 연도 `h2`에 `id="y{연도}"` | 칩 부품을 공유 클래스로 뺀다(`_shared` 또는 `custom.scss`의 `.jump-chips`) — 지금은 `.topics-index .tp-jump` · `.folder-jump`로 갈라져 있다. Archive 본문이 `article`이라 `custom.scss` 본문 링크 밑줄을 칩에서 꺼야 한다 |
| L-05 행 규칙 | `archive-page/.../archiveContent.scss`: `min-height: 44px; box-sizing: border-box`, `1fr` → `minmax(0, 1fr)`(두 곳 + 600 이하), 제목 `overflow-wrap: anywhere` | 플러그인 재빌드(`npm run build`) |
| G-09 상단 바 | `quartz.config.yaml` `byPageType."404"`에서 `topbar: []`를 지우고 frame을 `default`로(또는 404 전용 한 단 프레임) | 02 §5 그대로. 404 HTML은 깊이와 무관하게 하나라 상대 링크가 404로 간다 → `global-nav` · 로고(`page-title` 대체 컴포넌트) · `footer`의 RSS가 슬러그 `404`일 때 `/`로 시작하는 주소를 낸다. 검색 결과는 이미 절대 주소 |
| G-09 404 단 672 | `custom.scss`: `.center.minimal` 42rem 가운데, 홈 링크 누름 44 | 문구는 코어(`404.tsx`)라 그대로 |

새 컴포넌트: 없음(칩은 공유 클래스로 정리만). 플러그인 수정: `topics-page`, `archive-page`, `global-nav`(+ 로고 · 푸터 절대 주소).

## 7. 와이어와 다른 것

- 태그 쪽 breadcrumb(`Tags`): 와이어에는 있으나 빌드본에 없고 L-07이 "유지 · 새 진입로 없음"이라 넣지 않았다.
- Archive 섹션 간격 · 머리 모양은 빌드본 그대로다(와이어는 회색 근사).

## 8. 남은 결정

1. L-02 시리즈 소개 문구 4개(원고). 설정 키 이름(`seriesIntros` 제안).
2. 목록 프레임을 `custom.scss` `:has()`로 할지, 로컬 프레임 `list`로 할지(프레임 쪽이 빈 사이드바 DOM도 없앤다).
3. 404 단 폭: 문구가 한 줄이라 672와 960의 차이가 보이지 않는다. 02 §3대로 672로 두었다.
