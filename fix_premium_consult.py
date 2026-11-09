import pathlib
p = pathlib.Path("src/routes/_authenticated/hospital-doctor-dashboard.tsx")
t = p.read_text()
# Premium must show in BOTH review + consult, because OPEN switches to consult
t = t.replace(
  '{view==="review" && selected && fullProfile && (',
  '{(view==="review" || view==="consult") && selected && fullProfile && (',
  1
)
t = t.replace(
  '{view==="review" && selected && !fullProfile && (',
  '{(view==="review" || view==="consult") && selected && !fullProfile && (',
  1
)
p.write_text(t)
print("Premium now shows in review + consult:", t.count('view==="review" || view==="consult"'))
