"""Konversi mekanis tabel TKPI 2017 (PDF) ke CSV berdasarkan posisi kata. Tidak mengubah angka.

Jalankan: python data/tkpi/parse_tkpi.py <TKPI.pdf> data/tkpi/tkpi-2017.csv  (butuh pdfplumber)
"""
import csv
import re
import sys

import pdfplumber
COLS = ["air","energi","protein","lemak","kh","serat","abu","kalsium","fosfor","besi","natrium","kalium","tembaga","seng","retinol","b_kar","kar_total","thiamin","riboflavin","niasin","vit_c","bdd"]
code_re = re.compile(r"^[A-Z]{2}\d{3}$")
pdf = pdfplumber.open(sys.argv[1])
out = csv.writer(open(sys.argv[2], "w", newline="", encoding="utf8"), lineterminator="
")
out.writerow(["kode","nama","sumber","page"]+COLS)
n=0
for pi, p in enumerate(pdf.pages):
    ws = p.extract_words(keep_blank_chars=False)
    units = [w for w in ws if w["text"] in ("(g)","(Kal)","(mg)","(mcg)") ]
    if len(units) < 18: continue
    ut = min(w["top"] for w in units)
    urow = sorted([w for w in units if abs(w["top"]-ut) < 3], key=lambda w: w["x0"])
    if len(urow) != 21: print("skip page", pi+1, len(urow), file=sys.stderr); continue
    centers = [(w["x0"]+w["x1"])/2 for w in urow]
    bddw = [w for w in ws if w["text"].startswith("BDD") and w["top"] < ut and w["top"] > 60]
    centers.append(centers[-1] + (centers[-1]-centers[-2]) + 3)
    codes = sorted([w for w in ws if code_re.match(w["text"]) and w["x0"] < 60 and w["top"] > ut], key=lambda w: w["top"])
    namew = [w for w in ws if 60 <= w["x0"] < 150 and w["top"] > ut+3]
    for i, c in enumerate(codes):
        top = c["top"]
        line = [w for w in ws if abs(w["top"]-top) < 2.5 and w["x0"] >= 150]
        src = " ".join(w["text"] for w in line if w["x0"] < 195)
        vals = [""]*len(COLS)
        for w in line:
            if w["x0"] < 195: continue
            cx = (w["x0"]+w["x1"])/2
            j = min(range(len(centers)), key=lambda k: abs(centers[k]-cx))
            if abs(centers[j]-cx) < 14:
                vals[j] = (vals[j]+" "+w["text"]).strip()
        prev = codes[i-1]["top"] if i else ut
        nxt = codes[i+1]["top"] if i+1 < len(codes) else 10**6
        mine = [w for w in namew if abs(w["top"]-top) <= min(abs(w["top"]-prev), abs(w["top"]-nxt)) and (w["top"]-top) < 14 and (top-w["top"]) < 14]
        mine.sort(key=lambda w: (round(w["top"]), w["x0"]))
        name = " ".join(w["text"] for w in mine)
        out.writerow([c["text"], name, src, pi+1]+vals); n+=1
print(n, "rows", file=sys.stderr)
