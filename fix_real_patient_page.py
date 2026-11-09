import pathlib, glob, re

# FIND the patients page - it is NOT the doctor dashboard
cands = glob.glob("src/routes/**/hospital-patients*.tsx", recursive=True) + glob.glob("src/routes/**/patients*.tsx", recursive=True)
print("CANDIDATES:", cands)
for f in cands:
    t = pathlib.Path(f).read_text()
    if "Latest vitals" in t or "Folder" in t or "hospital-patients" in f:
        print(">>> REAL PAGE:", f, "len:", len(t))
        # Show its data variable names so we map correctly
        for m in re.findall(r"(const \[(\w+).*?useState|selectedPatient|currentPatient|patient\?\.(\w+))", t)[:20]:
            print(" ", m)
