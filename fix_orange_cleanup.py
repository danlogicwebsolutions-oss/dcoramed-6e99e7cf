import pathlib, re

for f in list(pathlib.Path("src").rglob("*.tsx")):
    t = f.read_text(errors="ignore")
    orig = t
    # 1. Fix old dark green that was missed
    t = t.replace("#0f4c4a", "#3D1E6B").replace("#0F4C4A", "#3D1E6B")
    t = t.replace("bg-[#0f4c4a]", "bg-[#3D1E6B]")

    # 2. Badges should NOT be solid orange - make them light orange with dark text
    t = t.replace('Badge className="bg-[#FF6B00] text-purple-800', 'Badge className="bg-[#FF6B00]/15 text-[#FF6B00]')

    # 3. TabsTrigger active should be purple, not orange
    t = t.replace("data-[state=active]:bg-[#FF6B00]", "data-[state=active]:bg-[#3D1E6B]")

    # 4. Header divs that got turned orange - back to purple (only in doctor-dashboard header bars)
    # These are the px-4 py-2 header bars, not buttons
    t = re.sub(r'<div className="bg-\[#FF6B00\] text-white px-4 py-2', '<div className="bg-[#3D1E6B] text-white px-4 py-2', t)

    # 5. Login button text should be white on orange, not dark
    t = t.replace("bg-[#FF6B00] hover:bg-[#FF6B00] text-slate-950", "bg-[#FF6B00] hover:bg-[#E85D00] text-white")

    # 6. Any hover:bg-[#FF6B00] without /90 should be darker orange
    t = t.replace("hover:bg-[#FF6B00] text-white", "hover:bg-[#E85D00] text-white")
    t = t.replace("hover:bg-[#FF6B00] text-slate", "hover:bg-[#E85D00] text-white")

    if t != orig:
        f.write_text(t)
        print(f"✅ fixed {f.name}")

print("Done cleanup")
