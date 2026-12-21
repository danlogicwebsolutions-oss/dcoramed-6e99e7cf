import pathlib, re

for css in list(pathlib.Path("src").rglob("*.css")):
    t = css.read_text(errors="ignore")
    orig = t
    # shadcn sidebar vars - light + dark mode
    # Old green is usually: 152 / 160 / 170 hue, 30-60% sat
    # Replace any --sidebar-* with Intron Purple values
    replacements = {
        "--sidebar-background:": "--sidebar-background: 263 55% 22%; /* was green */ --sidebar-background-old:",
        "--sidebar-foreground:": "--sidebar-foreground: 0 0% 100%; /* was */ --sidebar-foreground-old:",
        "--sidebar-primary:": "--sidebar-primary: 263 55% 22%; /* was */ --sidebar-primary-old:",
        "--sidebar-primary-foreground:": "--sidebar-primary-foreground: 0 0% 100%; /* was */ --sidebar-primary-foreground-old:",
        "--sidebar-accent:": "--sidebar-accent: 263 55% 30%; /* was */ --sidebar-accent-old:",
        "--sidebar-accent-foreground:": "--sidebar-accent-foreground: 0 0% 100%; /* was */ --sidebar-accent-foreground-old:",
        "--sidebar-border:": "--sidebar-border: 263 40% 30%; /* was */ --sidebar-border-old:",
        "--sidebar-ring:": "--sidebar-ring: 22 100% 50%; /* was */ --sidebar-ring-old:",
    }
    # Simpler: regex replace the value after each var up to ;
    t = re.sub(r'--sidebar-background:\s*[^;]+;', '--sidebar-background: 263 55% 22%;', t)
    t = re.sub(r'--sidebar-foreground:\s*[^;]+;', '--sidebar-foreground: 0 0% 100%;', t)
    t = re.sub(r'--sidebar-primary:\s*[^;]+;', '--sidebar-primary: 263 55% 22%;', t)
    t = re.sub(r'--sidebar-primary-foreground:\s*[^;]+;', '--sidebar-primary-foreground: 0 0% 100%;', t)
    t = re.sub(r'--sidebar-accent:\s*[^;]+;', '--sidebar-accent: 270 60% 88%;', t)
    t = re.sub(r'--sidebar-accent-foreground:\s*[^;]+;', '--sidebar-accent-foreground: 263 55% 22%;', t)
    t = re.sub(r'--sidebar-border:\s*[^;]+;', '--sidebar-border: 263 40% 32%;', t)
    t = re.sub(r'--sidebar-ring:\s*[^;]+;', '--sidebar-ring: 22 100% 50%;', t)
    if t != orig:
        css.write_text(t)
        print(f"✅ fixed {css}")

print("Done - sidebar vars now Intron Purple")
