import pathlib
p = pathlib.Path("src/routes/_authenticated/hospital-doctor-dashboard.tsx")
t = p.read_text()
# 1) THE CRASH - add useRef to import
t = t.replace(
  'import { useCallback, useEffect, useState, useMemo } from "react";',
  'import { useCallback, useEffect, useState, useMemo, useRef } from "react";'
)
# 2) Guard attachedResults so it can never crash the page again
t = t.replace("attachedResults.all.filter", "(attachedResults?.all || []).filter")
t = t.replace("attachedResults.all.length", "(attachedResults?.all || []).length")
t = t.replace("attachedResults.all.map", "(attachedResults?.all || []).map")
p.write_text(t)
print("fixed useRef + guarded attachedResults")
