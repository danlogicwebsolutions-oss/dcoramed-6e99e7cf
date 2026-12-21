import pathlib, re

# All remaining dark greens / teals that could be in the sidebar
GREEN_HEX = {
    "#0f3d2e": "#3D1E6B", "#0F3D2E": "#3D1E6B",
    "#0f4c4a": "#3D1E6B", "#0F4C4A": "#3D1E6B",
    "#134e4a": "#3D1E6B", "#134E4A": "#3D1E6B",
    "#115e59": "#3D1E6B", "#115E59": "#3D1E6B",
    "#0f766e": "#3D1E6B", "#0F766E": "#3D1E6B",
    "#042f2e": "#2E1552", "#042F2E": "#2E1552",
    "#064e3b": "#2E1552", "#064E3B": "#2E1552",
    "#065f46": "#2E1552", "#065F46": "#2E1552",
    "#047857": "#3D1E6B", "#059669": "#FF6B00",
    "#14532d": "#2E1552", "#14532D": "#2E1552",
    "#166534": "#2E1552", "#15803d": "#3D1E6B",
    "#1a5632": "#2E1552", "#0d3b33": "#2E1552",
    "#123f38": "#2E1552", "#0b3d2e": "#2E1552",
    "#1a3c34": "#2E1552", "#234e3f": "#2E1552",
}

for f in list(pathlib.Path("src").rglob("*.tsx")) + list(pathlib.Path("src").rglob("*.ts")) + list(pathlib.Path("src").rglob("*.css")):
    t = f.read_text(errors="ignore")
    orig = t
    for old, new in GREEN_HEX.items():
        t = t.replace(old, new)
    # Tailwind sidebar greens - any shade
    t = re.sub(r'\b(bg|text|border|ring|from|to|via|hover:bg|hover:text|divide|placeholder)-(emerald|teal|green|lime)-(\d+)\b', r'\1-purple-\3', t)
    # inline style: backgroundColor: '#...' green, background: '#...'
    t = re.sub(r"(background(?:Color)?\s*:\s*['\"])#[0-9a-fA-F]{6}(['\"])", lambda m: m.group(1) + "#3D1E6B" + m.group(2) if m.group(0).lower().find("0f3")>=0 or m.group(0).lower().find("134")>=0 else m.group(0), t)
    # Any remaining bg-[#xxxxxx] where xxxxxx looks green (G channel highest) -> purple
    def fix_arbitrary(m):
        hexv = m.group(1)
        r = int(hexv[0:2],16); g = int(hexv[2:4],16); b = int(hexv[4:6],16)
        # greenish if G > R+10 and G > B+5 and G > 60
        if g > r+10 and g > b+5 and g > 60:
            return m.group(0).replace("#"+hexv, "#3D1E6B").replace("#"+hexv.lower(), "#3D1E6B")
        return m.group(0)
    t = re.sub(r'bg-\[#([0-9a-fA-F]{6})\]', fix_arbitrary, t)
    t = re.sub(r'from-\[#([0-9a-fA-F]{6})\]', fix_arbitrary, t)
    t = re.sub(r'to-\[#([0-9a-fA-F]{6})\]', fix_arbitrary, t)

    if t != orig:
        f.write_text(t)
        print(f"✅ fixed {f}")

print("Done sidebar fix")
