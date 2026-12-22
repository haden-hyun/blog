# 와이어프레임

[02-ia-frame.md](../02-ia-frame.md)의 화면 프레임을 회색 HTML로 그린 것이다. 색은 회색뿐이고 크기·서체·간격은 지금 사이트 값이다. 브라우저로 직접 연다(`?qa`를 붙이면 기능 ID 이름표).

| 파일 | 화면 |
| --- | --- |
| `kit/` | 공용: `wf.css`(스타일), `shell.js`(상단 바·푸터), `data.js`(빌드본에서 뽑은 노트 99편, `build-data.py`가 만든다), `shoot.mjs`(촬영·검사), `cdp.mjs` |
| `home.html` | 홈: 낮춘 히어로, 추천 8 : 색인 4, 괘선 행 |
| `note.html?n=<slug>` | 노트: 본문 고정 3단(좌 이웃 글 1280~, 우 목차 1201~), 접힌 목차, 이어 읽기. 99편 아무 노트나 |
| `topics.html` · `folder.html?f=` · `archive.html` · `tag.html?t=` · `about.html` · `404.html` | 목록·기타. 생성물이다 — `node lists-gen.mjs`로 다시 만든다 |

촬영·검사: `node kit/shoot.mjs "note.html?n=<slug>" <출력 접두사> 1440x900 1280x720 390x844` → 스크린샷, `[data-wf]` 위치 json, 가로 넘침·겹침 출력.
