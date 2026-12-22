# public/ 빌드본 집계(.omc/research/design/features/notes.json)에서 와이어프레임용 노트 데이터를 만든다. 사용: python -X utf8 build-data.py <notes.json>
import json, sys, pathlib
src = json.load(open(sys.argv[1], encoding="utf8"))
TOPICS = {"programming": "Programming", "data-engineering": "Data Engineering", "tools": "Tools", "finance-property": "Finance & Property", "data-science": "Data Science", "computer-science": "Computer Science", "gis": "GIS"}
FOLDERS = {"postgresql": "PostgreSQL", "python-gis": "Python GIS", "python-operator": "PythonOperator"}
SERIES = {"deep-learning-basics": "딥러닝 기초", "obsidian-quartz-blog": "Obsidian과 Quartz로 블로그 만들기", "statistics-basics": "통계학 기초", "docker-basics": "Airflow를 위한 Docker 기초"}
name = lambda s: FOLDERS.get(s) or TOPICS.get(s) or " ".join(w[:1].upper() + w[1:] for w in s.split("-"))
notes = []
for slug, n in src.items():
    parts = slug.split("/")
    notes.append({"slug": slug, "title": n["title"], "desc": n["desc"], "created": n["created"], "revised": n["revised"], "minutes": n["minutes"],
                  "topic": parts[0], "folder": "/".join(parts[:-1]), "path": [name(p) for p in parts[:-1]], "series": n["series"],
                  "ep": n["ep"], "toc": n["toc"], "backlinks": n["backlinks"], "tags": n["conceptTags"]})
notes.sort(key=lambda n: n["created"], reverse=True)
out = {"notes": notes, "topics": TOPICS, "series": SERIES,
       "featured": ["tools/obsidian/quartz/build/obsidian-quartz-blog", "finance-property/real-estate/address-pnu", "data-science/deep-learning/neural-network", "gis/concept/crs"]}
pathlib.Path(__file__).with_name("data.js").write_text("// 생성물: build-data.py\nwindow.WF = " + json.dumps(out, ensure_ascii=False) + ";\n", encoding="utf8")
print(len(notes), "notes")
