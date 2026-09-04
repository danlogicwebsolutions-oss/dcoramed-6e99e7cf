DROP TRIGGER IF EXISTS trg_audit_hospital_clinical_notes ON public.hospital_clinical_notes;
CREATE TRIGGER trg_audit_hospital_clinical_notes AFTER INSERT OR UPDATE OR DELETE ON public.hospital_clinical_notes FOR EACH ROW EXECUTE FUNCTION public.write_clinical_audit('hospital_clinical_notes');

DROP TRIGGER IF EXISTS trg_audit_hospital_vitals ON public.hospital_vitals;
CREATE TRIGGER trg_audit_hospital_vitals AFTER INSERT OR UPDATE OR DELETE ON public.hospital_vitals FOR EACH ROW EXECUTE FUNCTION public.write_clinical_audit('hospital_vitals');

DROP TRIGGER IF EXISTS trg_audit_hospital_prescriptions ON public.hospital_prescriptions;
CREATE TRIGGER trg_audit_hospital_prescriptions AFTER INSERT OR UPDATE OR DELETE ON public.hospital_prescriptions FOR EACH ROW EXECUTE FUNCTION public.write_clinical_audit('hospital_prescriptions');

DROP TRIGGER IF EXISTS trg_audit_hospital_diagnostic_orders ON public.hospital_diagnostic_orders;
CREATE TRIGGER trg_audit_hospital_diagnostic_orders AFTER INSERT OR UPDATE OR DELETE ON public.hospital_diagnostic_orders FOR EACH ROW EXECUTE FUNCTION public.write_clinical_audit('hospital_diagnostic_orders');

DROP TRIGGER IF EXISTS trg_audit_hospital_encounters ON public.hospital_encounters;
CREATE TRIGGER trg_audit_hospital_encounters AFTER INSERT OR UPDATE OR DELETE ON public.hospital_encounters FOR EACH ROW EXECUTE FUNCTION public.write_clinical_audit('hospital_encounters');

DROP TRIGGER IF EXISTS trg_audit_hospital_patients ON public.hospital_patients;
CREATE TRIGGER trg_audit_hospital_patients AFTER INSERT OR UPDATE OR DELETE ON public.hospital_patients FOR EACH ROW EXECUTE FUNCTION public.write_clinical_audit('hospital_patients');

DROP TRIGGER IF EXISTS trg_audit_ehr_records ON public.ehr_records;
CREATE TRIGGER trg_audit_ehr_records AFTER INSERT OR UPDATE OR DELETE ON public.ehr_records FOR EACH ROW EXECUTE FUNCTION public.write_clinical_audit('ehr_records');

DROP TRIGGER IF EXISTS trg_audit_booking_vitals ON public.booking_vitals;
CREATE TRIGGER trg_audit_booking_vitals AFTER INSERT OR UPDATE OR DELETE ON public.booking_vitals FOR EACH ROW EXECUTE FUNCTION public.write_clinical_audit('booking_vitals');