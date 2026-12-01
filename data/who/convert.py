"""Konversi mekanis tabel WHO (.xlsx) ke CSV. Tidak mengubah angka.

Jalankan: python data/who/convert.py  (butuh openpyxl)
"""
from pathlib import Path

import openpyxl

HERE = Path(__file__).parent
for src in sorted((HERE / "original").glob("*.xlsx")):
    sheet = openpyxl.load_workbook(src, read_only=True, data_only=True).worksheets[0]
    rows = [r for r in sheet.iter_rows(values_only=True) if r and r[0] is not None]
    text = "\n".join(",".join(str(c) for c in r[:13]) for r in rows) + "\n"
    (HERE / "csv" / f"{src.stem}.csv").write_text(text, encoding="utf-8", newline="\n")
