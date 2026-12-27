"""Od tools/recepti_*.txt i tools/slike.json pravi recepti.js. Pokretanje: py tools/build.py"""
import json, re, sys
from pathlib import Path
R = Path(__file__).resolve().parent.parent
JED = {"g", "ml", "kom", "kašika", "kašičica", "kesica", "prstohvat", "pakovanje", "list"}
KAT = {"torte", "kolaci", "sitni", "pite", "krem"}
sl = json.loads((R / "tools/slike.json").read_text("utf8")) if (R / "tools/slike.json").exists() else {}
out, err = [], []
for f in sorted((R / "tools").glob("recepti_*.txt")):
    for blok in re.split(r"(?m)^@", f.read_text("utf8"))[1:]:
        L = blok.strip().splitlines(); p = L[0].split("|")
        if len(p) != 10: err.append(("zaglavlje", L[0])); continue
        r = dict(id=p[0], n=p[1], k=p[2], p=int(p[3]), o=p[4], tp=int(p[5]), tr=int(p[6]), th=int(p[7]), w=int(p[8]), t=p[9].split(","), s=[], c=[])
        if r["k"] not in KAT: err.append((r["id"], "kategorija"))
        for l in L[1:]:
            if not l.strip(): continue
            z, x = l[0], l[1:].strip()
            if z == ">": r["d"] = x
            elif z == "~": r["l"] = [q.strip().split(" ", 1) for q in x.split(";")]
            elif z == "#": r["s"].append([x, []])
            elif z == "-":
                q = x.split("|"); a, u = q[0].split(" ", 1)
                if u not in JED: err.append((r["id"], x))
                r["s"][-1][1].append([float(a) if "." in a else int(a), u] + q[1:])
            elif z == "*": r["c"].append(x)
            elif z == "!": r["b"] = x
            elif z == "s": r["i"] = x
            else: err.append((r["id"], l))
        if r["id"] in sl: r["f"] = [sl[r["id"]][k] for k in ("a", "lic", "page")]
        if not (r.get("d") and r.get("b") and r["c"] and r["s"]): err.append((r["id"], "nepotpuno"))
        out.append(r)
ids = [r["id"] for r in out]
if len(set(ids)) != len(ids): err.append("dupli id")
(R / "recepti.js").write_text("const RECEPTI=" + json.dumps(out, ensure_ascii=False, separators=(",", ":")) + ";\n", "utf8")
print(len(out), "recepata,", sum("f" in r for r in out), "sa slikom", "greške:", err, "bez slike:", [r["id"] for r in out if "f" not in r])
sys.exit(bool(err))
