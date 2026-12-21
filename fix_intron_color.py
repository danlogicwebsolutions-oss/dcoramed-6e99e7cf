import pathlib, re

ROOT = pathlib.Path("src")
# --- Intron palette ---
PURPLE = "#3D1E6B"
PURPLE_DARK = "#2E1552"
PURPLE_LIGHT = "#6D4C9A"
ORANGE = "#FF6B00"
ORANGE_DARK = "#E85D00"
BG = "#F5F2FF"

# 1. Hardcoded hex greens -> Intron purple / orange
HEX_MAP = {
    "#0f3d2e": PURPLE, "#0F3D2E": PURPLE,
    "#0f3d1f": PURPLE, "#0F3D1F": PURPLE,
    "#0f766e": PURPLE, "#0F766E": PURPLE,
    "#0d9488": PURPLE_LIGHT, "#0D9488": PURPLE_LIGHT,
    "#14b8a6": PURPLE_LIGHT,
    "#10b981": ORANGE, "#059669": ORANGE,
    "#047857": PURPLE_DARK, "#065f46": PURPLE_DARK,
    "#064e3b": PURPLE_DARK,
    "#ecfdf5": BG, "#d1fae5": "#E9DEFF",
    "#a7f3d0": "#FFD9B8", "#6ee7b7": "#FFB877",
    "#f3efe6": BG, "#fcfdf9": "#FFFFFF",
    "#e8f5e9": "#EDE7FF",
}

# 2. Tailwind green/teal/emerald classes -> purple / orange
# bg-teal-700 / text-emerald-600 / border-green-500 etc.
def replace_tailwind(t: str) -> str:
    # primary buttons / headers: teal-700, teal-800, emerald-700, emerald-600, green-700 -> purple
    t = re.sub(r'\b(bg|text|border|ring|from|to|via|divide|placeholder|caret|accent)-(teal|emerald|green)-(700|800|900|950)\b', r'\1-purple-800', t)
    t = re.sub(r'\b(bg|text|border|ring|from|to|via|divide|placeholder|caret|accent)-(teal|emerald|green)-(500|600)\b', r'\1-purple-600', t)
    t = re.sub(r'\b(bg|text|border|ring|from|to|via|divide|placeholder|caret|accent)-(teal|emerald|green)-(400)\b', r'\1-purple-500', t)
    t = re.sub(r'\b(bg|text|border|ring|from|to|via|divide|placeholder|caret|accent)-(teal|emerald|green)-(300)\b', r'\1-purple-300', t)
    t = re.sub(r'\b(bg|text|border|ring|from|to|via|divide|placeholder|caret|accent)-(teal|emerald|green)-(200)\b', r'\1-purple-200', t)
    t = re.sub(r'\b(bg|text|border|ring|from|to|via|divide|placeholder|caret|accent)-(teal|emerald|green)-(100|50)\b', r'\1-purple-100', t)
    # light teal backgrounds like bg-teal-50 -> lavender bg
    t = t.replace("bg-teal-50", "bg-[#F5F2FF]")
    t = t.replace("bg-emerald-50", "bg-[#F5F2FF]")
    # hover variants handled by regex above (hover:bg-teal-700 -> hover:bg-purple-800 etc already via \b? need explicit)
    t = re.sub(r'hover:(bg|text|border)-(teal|emerald|green)-(700|800)', r'hover:\1-purple-800', t)
    t = re.sub(r'hover:(bg|text|border)-(teal|emerald|green)-(600)', r'hover:\1-purple-700', t)
    return t

count = 0
for f in list(ROOT.rglob("*.tsx")) + list(ROOT.rglob("*.ts")) + list(ROOT.rglob("*.css")):
    t = f.read_text(errors="ignore")
    orig = t
    for old, new in HEX_MAP.items():
        t = t.replace(old, new)
    t = replace_tailwind(t)
    # specific old brand hex in gradients
    t = t.replace("from-[#0f3d2e]", f"from-[{PURPLE}]")
    t = t.replace("to-[#0f766e]", f"to-[{PURPLE_LIGHT}]")
    if t != orig:
        f.write_text(t)
        count += 1
        print(f"✅ {f}")

# 3. Also fix global CSS / index.css if it defines --primary
for f in list(pathlib.Path(".").rglob("*.css")):
    if "node_modules" in str(f) or ".output" in str(f):
        continue
    t = f.read_text(errors="ignore")
    orig = t
    for old, new in HEX_MAP.items():
        t = t.replace(old, new)
    if t != orig:
        f.write_text(t)
        print(f"✅ css {f}")

print(f"Done - {count} files updated to Intron Purple + Orange")
