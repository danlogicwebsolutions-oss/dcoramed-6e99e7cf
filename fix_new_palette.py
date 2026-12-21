import pathlib, re

# Hex replacements - Purple -> Blue, Orange -> Teal, Lavender -> Grey
HEX = {
    "#3D1E6B": "#0056D2",
    "#3d1e6b": "#0056D2",
    "#2E1552": "#0041A8",
    "#2e1552": "#0041A8",
    "#6D4C9A": "#2F7DE1",
    "#6d4c9a": "#2F7DE1",
    "#5A3A8A": "#0041A8",
    "#E9DEFF": "#DCEBF8",
    "#E9DEFF".lower(): "#DCEBF8",
    "#F5F2FF": "#F4F7F9",
    "#f5f2ff": "#F4F7F9",
    "#FF6B00": "#00A69C",
    "#ff6b00": "#00A69C",
    "#E85D00": "#00857D",
    "#e85d00": "#00857D",
    "#F8C76D": "#00A69C",  # old gold accent -> teal
}

# Tailwind purple -> blue, orange -> teal
# purple-50..950 -> blue equivalent, orange-500 etc -> teal
for f in list(pathlib.Path("src").rglob("*.tsx")) + list(pathlib.Path("src").rglob("*.ts")) + list(pathlib.Path("src").rglob("*.css")):
    t = f.read_text(errors="ignore")
    orig = t
    for old, new in HEX.items():
        t = t.replace(old, new)
    # Tailwind classes: bg-purple-600 -> bg-blue-600, text-purple-800 -> text-[#0056D2], etc.
    # Use blue scale for structure, keep exact hex for primary
    t = re.sub(r'\bpurple-50\b', 'blue-50', t)
    t = re.sub(r'\bpurple-100\b', 'blue-50', t)
    t = re.sub(r'\bpurple-200\b', 'blue-100', t)
    t = re.sub(r'\bpurple-300\b', 'blue-200', t)
    t = re.sub(r'\bpurple-400\b', 'blue-400', t)
    t = re.sub(r'\bpurple-500\b', 'blue-500', t)
    t = re.sub(r'\bpurple-600\b', 'blue-600', t)
    t = re.sub(r'\bpurple-700\b', '[#0056D2]', t)
    t = re.sub(r'\bpurple-800\b', '[#0056D2]', t)
    t = re.sub(r'\bpurple-900\b', '[#0041A8]', t)
    t = re.sub(r'\bpurple-950\b', '[#2D3E50]', t)
    # orange tailwind -> teal
    t = re.sub(r'\borange-50\b', 'teal-50', t)
    t = re.sub(r'\borange-100\b', 'teal-100', t)
    t = re.sub(r'\borange-200\b', 'teal-200', t)
    t = re.sub(r'\borange-400\b', 'teal-400', t)
    t = re.sub(r'\borange-500\b', '[#00A69C]', t)
    t = re.sub(r'\borange-600\b', '[#00857D]', t)
    # Any leftover bg-[#FF6B00]/15 etc already handled by HEX, but catch lowercase
    t = t.replace("#ff6b00", "#00A69C")
    if t != orig:
        f.write_text(t)
        print(f"✅ {f}")

print("Done - New palette: Blue #0056D2 + Teal #00A69C + Grey #F4F7F9 + Ink #2D3E50")
