import pathlib, re
p = pathlib.Path("src/routes/_authenticated/hospital-doctor-dashboard.tsx")
t = p.read_text()

# 1. Add parser helper after imports (once)
if "parseLabReport" not in t:
    # Find first function / export after imports - insert before it
    m = re.search(r'\nfunction |\nexport ', t)
    helper = '''
// Parse Lab result_notes: "=== TEST: FBC ===\\nPARAMETERS\\nHaemoglobin: 12.4 g/dL\\n...\\nREMARKS\\n..."
export function parseLabReport(result_notes?: string|null){
  if(!result_notes) return [];
  const out:any[]=[];
  const parts = String(result_notes).split(/=== TEST:\\s*/);
  for(const part of parts){
    if(!part.trim()) continue;
    const end = part.indexOf(" ===");
    if(end===-1) continue;
    const test = part.slice(0,end).trim();
    const body = part.slice(end+4);
    const paramSec = body.split(/REMARKS_SECTION|REMARKS/i);
    const paramLines = (paramSec[0]||"").split("\\n").map((l:string)=>l.trim()).filter((l:string)=>l && !/PARAMETER/i.test(l) && l.includes(":"));
    const params = paramLines.map((l:string)=>{ const i=l.indexOf(":"); return { name:l.slice(0,i).trim(), value:l.slice(i+1).trim() }; });
    const remarks = (paramSec[1]||"").replace(/^[:\\s]+/,"").trim();
    out.push({ test, params, remarks });
  }
  return out;
}
'''
    t = t[:m.start()] + helper + t[m.start():]
    print("✅ parseLabReport added")

# 2. FIX: load ALL encounters' labs, not just one encounterId
old = "    const encIds = encounterId ? [encounterId] : [];"
new = "    const encIds = (encounters||[]).map((e:any)=>e.id).filter(Boolean); // FIX: all visits, not just one encounterId"
if old in t:
    t = t.replace(old, new)
    print("✅ encIds fixed to all encounters")
else:
    print("⚠️ encIds line not found - paste line 240")

# 3. Attach parsed results to each lab for easy rendering
old2 = "    const labResults = diagnosticOrders.filter((d:any)=> d.order_kind===\"lab\");"
new2 = """    const labResults = diagnosticOrders.filter((d:any)=> d.order_kind==="lab").map((d:any)=>({ ...d, parsed: parseLabReport(d.result_notes) }));"""
if old2 in t:
    t = t.replace(old2, new2)
    print("✅ labResults now has .parsed")
else:
    print("⚠️ labResults line not found")

p.write_text(t)
print("Done. Check:", "parseLabReport" in p.read_text(), "all visits" in p.read_text())
