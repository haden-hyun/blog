# 시안

커밋된 빌드본(`public/`) 위에 새 프레임을 덧입힌 시안이다. 실제 원고·색·서체로 본다.

```bash
node docs/redesign/sian/server.mjs        # 주소가 나온다. 브라우저로 연다
```

- 서버는 모든 HTML에 `sian.css`·`sian.js`를 넣고, 방문 집계(GA·GoatCounter)와 댓글 스크립트는 빼고 내보낸다.
- `/__wf/`는 `../wireframe/`이다(노트 데이터 `kit/data.js`, 이어 읽기 규칙 재사용).

| 파일 | 화면 | 규격 |
| --- | --- | --- |
| `shell.css` · `shell.js` | 전역: About 탭(G-02), 소셜 링크를 푸터로(G-07·G-08), 건너뛰기(G-06) | 02 §2.1 |
| `home.css` · `home.js` | 홈 | [03-home.md](../03-home.md) |
| `note.css` · `note.js` | 노트 | [04-note.md](../04-note.md) |
| `lists.css` · `lists.js` | Topics · 폴더 · Archive · 태그 · 404 | [05-lists.md](../05-lists.md) |
| `visual.css` · `visual.js` | 시각 결정(라벨 도장 · 히어로 판 · 다크 크림 잉크 · 제목 위계 · 굵기 · Mono 범위 · Topics 섹션 링크). 맨 끝에 불러 위 파일을 이긴다. 새 hex는 이 파일 맨 위 토큰 블록에만 | [06-visual-review.md](../06-visual-review.md) §9 · §10 |

시안 코드는 구현 초안이다. 각 규격 문서의 구현 대응표가 어느 플러그인·`custom.scss` 절로 옮길지 적는다.

`review/`는 시각 결정 전 비교 견본이다(기록으로 둔다). 결정이 `visual.css`로 반영된 뒤에는 견본의 전/후 비교는 의미가 없다 — 양쪽 다 이미 반영된 화면 위에 덧입힌다.
