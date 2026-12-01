"""Build lib/demo-data.json from the seed SQL, for local previews only.
Usage: python3 scripts/make-demo-data.py path/to/002_seed_50_schools.sql"""
import json, re, sys
sql = open(sys.argv[1], encoding="utf-8").read()
schools, sources, facts = [], [], []
for m in re.finditer(r"insert into schools\(name_th,name_en,area_office,district\) values \('((?:[^']|'')*)','((?:[^']|'')*)','((?:[^']|'')*)','((?:[^']|'')*)'\);", sql):
    th, en, ao, d = [x.replace("''", "'") for x in m.groups()]
    schools.append({"id": len(schools) + 1, "name_th": th, "name_en": en,
                    "area_office": None if ao.startswith(("verify", "OBEC")) else ao,
                    "district": None if d == "verify" else d})
for i, m in enumerate(re.finditer(r"insert into sources\(code,title,url,level,retrieved_at\) values \('(\w+)','((?:[^']|'')*)','([^']*)','(\w+)','([^']*)'\);", sql)):
    code, title, url, level, ret = m.groups()
    sources.append({"id": i + 1, "code": code, "title": title.replace("''", "'"), "url": url, "level": level, "retrieved_at": ret})
sid = {s["name_th"]: s["id"] for s in schools}
src = {s["code"]: s for s in sources}
for m in re.finditer(r"select s\.id,'(\w+)',(\d+),([\d.]+),src\.id,'import-v1',(?:'(?:[^']|'')*'|null) from schools s, sources src where s\.name_th='((?:[^']|'')*)' and src\.code='(\w+)';", sql):
    key, yr, val, name, code = m.groups()
    s = src[code]
    facts.append({"school_id": sid[name.replace("''", "'")], "metric_key": key, "academic_year": int(yr), "value_num": float(val),
                  "source_id": s["id"], "level": s["level"], "agreeing_sources": 1})
json.dump({"schools": schools, "sources": sources, "facts": facts}, open("lib/demo-data.json", "w"), ensure_ascii=False)
print(len(schools), len(sources), len(facts))
