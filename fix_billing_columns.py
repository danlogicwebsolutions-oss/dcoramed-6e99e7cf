import pathlib
p = pathlib.Path("src/routes/_authenticated/hospital-billing.tsx")
t = p.read_text()

# --- 1. LOAD: use real columns ---
t = t.replace(
    '''    (inv||[]).forEach((r:any)=> rows.push({ id:r.id, invoice_no:r.invoice_no||r.invoice_number||r.id?.slice(0,8), date:r.created_at, patient:r.patient_name||r.full_name||"Patient", patient_id:r.hospital_patient_id||r.patient_id, total:num(r.total_amount??r.total??r.amount), mode:r.payment_method||r.mode||"Cash", status:r.status||"pending", source:"invoice", raw:r }));''',
    '''    (inv||[]).forEach((r:any)=> rows.push({ id:r.id, invoice_no:r.invoice_number||r.id?.slice(0,8), date:r.created_at, patient:"Invoice "+(r.invoice_number||String(r.id).slice(0,8)), patient_id:null, total:num(r.total_kobo)/100, mode:r.payment_method||"Cash", status:r.status||"pending", source:"invoice", raw:r }));'''
)
t = t.replace(
    '''    (pay||[]).forEach((r:any)=> rows.push({ id:r.id, date:r.created_at, patient:r.patient_name||"Patient", patient_id:r.hospital_patient_id||r.patient_id, total:num(r.amount), mode:r.payment_method||r.method||"Cash", status:r.status||"paid", source:"payment", raw:r }));''',
    '''    (pay||[]).forEach((r:any)=> rows.push({ id:r.id, date:r.created_at, patient:"Payment "+String(r.id).slice(0,8), patient_id:r.patient_id||null, total:num(r.amount_ngn ?? r.amount), mode:r.method||r.channel||"Cash", status:r.status||"paid", source:"payment", raw:r }));'''
)

# --- 2. SAVE: processPayment - real columns ---
old_pay = t[t.find("  // --- REAL SAVE: Payment"):t.find("  // --- REAL SAVE: Claim")]
new_pay = '''  // --- REAL SAVE: Payment -> hospital_invoices + items + payments + ledger + log ---
  const processPayment=async()=>{
    if(!cart.length) return alert("Cart is empty");
    if(!selected){ if(!confirm("No patient selected. Bill as Walk-in?")) return; }
    setSaving(true); setMsg("");
    try{
      const totalKobo = Math.round(cartTotal*100);
      const paidKobo = payMode==="Claim" ? 0 : totalKobo;
      const invNo = "INV-"+Date.now().toString().slice(-8);
      // 1. Invoice - ONLY real columns
      const { data: inv, error: invErr } = await supabase.from("hospital_invoices").insert({
        hospital_id: selected?.raw?.hospital_id || null,
        encounter_id: null,
        invoice_number: invNo,
        status: payMode==="Claim" ? "pending_vetting" : "paid",
        total_kobo: totalKobo,
        amount_paid_kobo: paidKobo,
        payment_method: payMode,
        payer_type: selected?.payer || (payMode==="Claim"?"hmo":"cash"),
        nhis_covered_kobo: Math.round(coverage*100),
        invoice_kind: payMode==="Claim" ? "hmo_claim" : "cash",
        paid_at: payMode==="Claim" ? null : new Date().toISOString(),
      }).select().single();
      if(invErr) throw invErr;
      // 2. Items - ONLY real columns
      const items = cart.map((c:any)=>({ hospital_id: selected?.raw?.hospital_id || null, invoice_id: inv.id, description: c.item, category: c.type||"Service", quantity: 1, unit_price_kobo: Math.round(num(c.price)*100) }));
      const { error: itemErr } = await supabase.from("hospital_invoice_items").insert(items);
      if(itemErr) console.warn("items warn:", itemErr.message);
      // 3. Payment + log + ledger (only if not Claim)
      if(payMode!=="Claim" && selected?.id){
        const ref = "TX-"+Date.now();
        await supabase.from("payments").insert({ patient_id: selected.id, amount: Math.round(cartTotal), amount_ngn: cartTotal, method: payMode, channel: payMode, status: "paid", paid_at: new Date().toISOString(), cashier_id: null });
        await supabase.from("hospital_payments_log").insert({ hospital_id: selected?.raw?.hospital_id || null, type: "payment", amount_kobo: totalKobo, status: "paid", reference: ref });
        await supabase.from("hospital_transaction_ledger").insert({ patient_id: selected.id, amount: cartTotal, status: "paid", reference: ref });
      }
      // 4. If Claim, also create hmo_claims row
      if(payMode==="Claim" && selected?.id){
        await supabase.from("hmo_claims").insert({ patient_user_id: selected?.raw?.user_id || selected?.raw?.patient_user_id || selected.id, hmo_provider: selected.hmo||"HMO", member_number: selected.hmoId||null, amount_ngn: cartTotal, status: "pending_vetting", notes: cart.map((c:any)=>c.item).join(", ") + " | Invoice " + invNo });
      }
      setMsg(`✅ Saved! Invoice ${invNo} • ${fmt(cartTotal)} • ${payMode==="Claim"?"Sent to Vetting":"Paid"}`);
      setCart([]); await loadTxns();
    }catch(e:any){ console.error(e); alert("Save failed: "+(e.message||e)); setMsg("❌ Save failed: "+(e.message||e)); }
    setSaving(false);
  };

'''
t = t.replace(old_pay, new_pay)

# --- 3. SAVE: submitClaim - real hmo_claims columns ---
old_claim = t[t.find('  // --- REAL SAVE: Claim'):t.find('  return (')]
new_claim = '''  // --- REAL SAVE: Claim -> hmo_claims (this is what /pending reads) ---
  const submitClaim=async()=>{
    if(!cart.length) return alert("Add services first");
    if(!selected) return alert("Select a patient first - HMO claim needs a patient + HMO No");
    setSaving(true);
    try{
      const { data, error } = await supabase.from("hmo_claims").insert({
        patient_user_id: selected?.raw?.user_id || selected?.raw?.patient_user_id || selected.id,
        hmo_provider: selected.hmo||"HMO",
        member_number: selected.hmoId||null,
        amount_ngn: cartTotal,
        status: "pending_vetting",
        diagnosis_code: null,
        hmo_reference: "CLM-"+Date.now().toString().slice(-8),
        notes: cart.map((c:any)=>c.item).join(", ") + " | Patient: " + selected.name + " | MRN: " + selected.mrn,
      }).select().single();
      if(error) throw error;
      setMsg(`✅ Claim ${data.hmo_reference} sent to HMO Vetting • ${fmt(cartTotal)}`);
      setCart([]); await loadTxns();
      navigate({to:"/hospital-billing/pending"});
    }catch(e:any){ console.error(e); alert("Claim failed: "+(e.message||e)); }
    setSaving(false);
  };

'''
t = t.replace(old_claim, new_claim)
p.write_text(t)
print("✅ Billing columns fixed to real schema")
print("has total_kobo:", "total_kobo" in t)
print("has amount_ngn:", "amount_ngn" in t)
print("has patient_name left:", "patient_name" in t)
