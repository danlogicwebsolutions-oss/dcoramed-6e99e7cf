import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Building2, MapPin } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/hospital/$slug")({ component: HospitalProfile });

function HospitalProfile() {
  const { slug } = Route.useParams();
  const navigate = useNavigate();
  const [h, setH] = useState<any>(null);
  const [doctors, setDoctors] = useState<any[]>([]);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.from("hospitals").select("*").or(`slug.eq.${slug},id.eq.${slug}`).maybeSingle();
      setH(data);
      if (data) {
        const { data: d } = await supabase.from("hospital_staff").select("*").eq("hospital_id", data.id).limit(20);
        setDoctors(d ?? []);
      }
    })();
  }, [slug]);

  if (h === null) return <div className="p-8 text-center">Loading hospital...</div>;
  if (!h) return <div className="p-8 text-center">Hospital not found.</div>;

  const fee = (h.online_consultation_fee_kobo ?? 500000) / 100;
  const logo = h.logo_path?.startsWith("http") ? h.logo_path : h.logo_path ? supabase.storage.from("hospital-logos").getPublicUrl(h.logo_path.replace("hospital-logos/", "")).data.publicUrl : "";

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <div className="flex gap-4 items-center">
        {logo ? <img src={logo} className="w-24 h-24 rounded-2xl object-cover" alt={h.name} /> : <div className="w-24 h-24 rounded-2xl bg-teal-100 flex items-center justify-center"><Building2 className="w-10 h-10 text-teal-700" /></div>}
        <div>
          <h1 className="text-3xl font-bold">{h.name}</h1>
          <p className="text-muted-foreground flex items-center gap-1"><MapPin className="w-4 h-4" />{h.city} • {h.address}</p>
          <p className="font-bold text-teal-700 mt-1">₦{fee.toLocaleString()} / Online Consultation</p>
        </div>
      </div>
      <p>{h.about || "Verified hospital on D-Coramed."}</p>
      <Button className="bg-orange-500 h-12 text-base w-full sm:w-auto" onClick={() => navigate({ to: "/book-consultation", search: { hospitalId: h.id } })}>Book Consultation — ₦{fee.toLocaleString()}</Button>
      <h2 className="text-xl font-bold pt-4">Doctors at {h.name}</h2>
      {doctors.length === 0 ? <p className="text-muted-foreground">No doctors listed yet — you can still book a general consultation with this hospital.</p> : (
        <div className="grid md:grid-cols-3 gap-3">
          {doctors.map((d: any) => (
            <div key={d.id} className="border rounded-xl p-3">
              <p className="font-bold">{d.full_name || d.name}</p>
              <p className="text-sm text-muted-foreground">{d.specialty || d.role || "Doctor"}</p>
              <Button size="sm" className="mt-2 w-full" onClick={() => navigate({ to: "/book-consultation", search: { doctorId: d.id, hospitalId: h.id } })}>Book</Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
