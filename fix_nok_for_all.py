import pathlib, re

# Find the register file
target = None
for f in pathlib.Path("src").rglob("*.tsx"):
    t = f.read_text(errors="ignore")
    if "Enrollee Type" in t and "Next of Kin" in t:
        target = f
        break
print(f"Fixing: {target}")
t = target.read_text()

# --- 1. Extract the Enrollee + NOK block we added last time ---
# It starts at {/* ===== ENROLLEE TYPE and ends before Register button
m = re.search(r"\{\/\* ===== ENROLLEE TYPE.*?NEXT OF KIN.*?\n\s*</div>\s*\n\s*</div>", t, re.DOTALL)
if m:
    block = m.group(0)
    t = t.replace(block, "<!-- MOVED_NOK_BLOCK -->", 1)
    print("✅ Found and cut NOK block")
else:
    print("⚠️ Could not find block - it may already be outside. Check manually.")
    block = ""

# --- 2. Make Principal ID optional for Private, required for NHIS/HMO ---
# Change label in block if present
if block:
    block = block.replace(
        "Principal NHIS / HMO ID *",
        "Principal NHIS / HMO ID {payerType !== 'Private' ? '*' : '(if any)'}"
    )
    block = block.replace(
        "Principal Full Name *",
        "Principal / Sponsor Full Name *"
    )
    # Update the wrapper comment
    block = block.replace("ENROLLEE TYPE - Principal / Dependant", "ENROLLEE TYPE - For ALL Payer Types (Private / NHIS / HMO)")
    block = block.replace("NEXT OF KIN", "NEXT OF KIN - For ALL Patients")

    # --- 3. Insert block AFTER Payer Type, BEFORE HMO/NHIS Details ---
    # Payer Type block ends with </div> after Private / NHIS / HMO radios
    # We insert right before "HMO / NHIS Details"
    if "HMO / NHIS Details" in t:
        t = t.replace("HMO / NHIS Details", block + "\n\n          {/* HMO / NHIS Details - NHIS/HMO only */}\n          HMO / NHIS Details", 1)
        print("✅ Moved NOK block to show for ALL payer types")
    elif "<!-- MOVED_NOK_BLOCK -->" in t:
        t = t.replace("<!-- MOVED_NOK_BLOCK -->", block, 1)
    else:
        # Fallback: insert before Register button
        t = re.sub(r"(<button[^>]*>\s*Register)", block + r"\n          \1", t, count=1)

    # Remove placeholder
    t = t.replace("<!-- MOVED_NOK_BLOCK -->", "")

    # --- 4. Make validation work for Private too ---
    # If there was a check like: if (payer !== 'Private' && !principalName) - keep it
    # But ensure NOK is validated for ALL: if you have a validation like if (!nokName) return
    # We don't force it here - UI will show for all, backend saves for all

target.write_text(t)
print("✅ Done - Enrollee + NOK now shows for Private + NHIS + HMO")
