import pathlib, re

ORANGE = "bg-[#FF6B00]"
ORANGE_HOVER = "hover:bg-[#E85D00]"
ORANGE_BORDER = "border-[#FF6B00]"

# Only these buttons become orange - everything else stays purple
CTA_KEYWORDS = [
    "OPEN", "Finish Consultation", "Finish", "Send to Lab", "Send To Lab",
    "Start Consultation", "Complete Consultation", "Save Prescription",
    "Admit", "Discharge", "Checkout", "Collect Payment", "Verify",
    "Approve", "Confirm", "Create Appointment", "New Appointment",
    "Add Patient", "Register Patient", "Send to Pharmacy",
    "Order Lab", "Prescribe", "Complete", "Submit", "Pay Now",
    "Check In", "Start Visit", "End Visit"
]

count = 0
for f in list(pathlib.Path("src").rglob("*.tsx")):
    lines = f.read_text(errors="ignore").splitlines()
    changed = False
    new_lines = []
    for i, line in enumerate(lines):
        # look at this line + next 2 lines for CTA text (Button text is often on next line)
        context = " ".join(lines[i:i+3])
        is_cta = any(k in context for k in CTA_KEYWORDS)
        # only touch lines that are actually a button with purple bg
        if is_cta and ("bg-purple-" in line or "bg-[#3D1E6B]" in line):
            orig = line
            line = re.sub(r'bg-purple-\d+', ORANGE, line)
            line = re.sub(r'bg-\[#3D1E6B\]', ORANGE, line)
            line = re.sub(r'hover:bg-purple-\d+', ORANGE_HOVER, line)
            line = re.sub(r'hover:bg-\[#3D1E6B\]', ORANGE_HOVER, line)
            # keep text white, make ring orange if present
            line = re.sub(r'ring-purple-\d+', 'ring-[#FF6B00]', line)
            if line != orig:
                changed = True
                print(f"🧡 {f.name}: {line.strip()[:110]}")
        new_lines.append(line)
    if changed:
        f.write_text("\n".join(new_lines) + "\n")
        count += 1

print(f"Done - {count} files updated: CTA buttons now Intron Orange")
