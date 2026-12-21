import pathlib
p = pathlib.Path("src/styles.css")
t = p.read_text()

# The 3 lines that are still green
t = t.replace("--sidebar: #0D5C5B;", "--sidebar: #3D1E6B;")
t = t.replace("--sidebar: #0B5A70;", "--sidebar: #3D1E6B;")
t = t.replace("--sidebar-accent: #138281;", "--sidebar-accent: #6D4C9A;")
t = t.replace("--sidebar-accent-foreground: #04252C;", "--sidebar-accent-foreground: #FFFFFF;")

# Also normalise the HSL ones my last script wrote to hex so they work in all browsers
t = t.replace("--sidebar-foreground: 0 0% 100%;", "--sidebar-foreground: #FFFFFF;")
t = t.replace("--sidebar-primary: 263 55% 22%;", "--sidebar-primary: #3D1E6B;")
t = t.replace("--sidebar-primary-foreground: 0 0% 100%;", "--sidebar-primary-foreground: #FFFFFF;")
t = t.replace("--sidebar-accent: 270 60% 88%;", "--sidebar-accent: #E9DEFF;")
t = t.replace("--sidebar-accent-foreground: 263 55% 22%;", "--sidebar-accent-foreground: #3D1E6B;")
t = t.replace("--sidebar-border: 263 40% 32%;", "--sidebar-border: #5A3A8A;")
t = t.replace("--sidebar-ring: 22 100% 50%;", "--sidebar-ring: #FF6B00;")

p.write_text(t)
print("✅ sidebar background now #3D1E6B")
