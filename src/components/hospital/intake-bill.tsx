  async function pay(method: string) {
    if (!invoice) return;

    const due = (invoice.total_kobo ?? 0) - (invoice.amount_paid_kobo ?? 0);
    if (due <= 0) {
      toast.info("Invoice is already fully paid.");
      onChange();
      return;
    }

    if (!['cash', 'transfer', 'pos'].includes(method)) {
      toast.error("Record a valid received cash, transfer or POS amount");
      return;
    }

    setBusy(true);
    const { error } = await supabase.rpc("hms_record_invoice_collection", {
      _hospital_id: hospitalId,
      _invoice_id: invoice.id,
      _amount_kobo: due,
      _method: method,
    });
    setBusy(false);
    if (error) return toast.error(error.message);
    toast.success("Payment received — patient can go to vitals");
    onChange();
  }
