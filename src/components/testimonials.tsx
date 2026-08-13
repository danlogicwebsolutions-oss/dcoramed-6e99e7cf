import { Quote, Star } from "lucide-react";

type Testimonial = { name: string; role: string; city: string; quote: string };

/** Patient and practitioner testimonials shown on the public landing page. */
const TESTIMONIALS: Testimonial[] = [
  { name: "Chiamaka Okafor", role: "Patient", city: "Lagos", quote: "My daughter had a night fever and every clinic was closed. A D-Coramed doctor saw us at 1am and the prescription reached our pharmacy before morning." },
  { name: "Dr. Emeka Nwosu", role: "General Practitioner", city: "Enugu", quote: "I now consult from my study between hospital shifts. Payments settle straight into my bank account — no chasing anybody for money." },
  { name: "Aisha Bello", role: "Patient", city: "Kano", quote: "I was managing my blood pressure alone for years. My D-Coramed doctor reviews my readings every month and adjusts my drugs. My BP is finally stable." },
  { name: "Tunde Adeyemi", role: "Patient", city: "Ibadan", quote: "No more three-hour queues. I booked at 8am, saw a doctor at 8:20am and was back at work before my first meeting." },
  { name: "Nurse Grace Ikpeme", role: "Registered Nurse", city: "Calabar", quote: "The platform respects nursing practice. I run follow-up and wound-care reviews, and everything I document stays in the patient's record." },
  { name: "Oluwaseun Adebayo", role: "Patient", city: "Abeokuta", quote: "My lab result was uploaded the same evening and my doctor explained every line on a video call. I have never felt this carried along." },
  { name: "Ifeoma Eze", role: "Patient", city: "Onitsha", quote: "As a new mother, driving out with a baby was torture. Paediatric advice on my phone changed everything for our family." },
  { name: "Pharm. Yusuf Danladi", role: "Community Pharmacist", city: "Abuja", quote: "Prescriptions arrive typed, signed and legible. Dispensing errors have practically disappeared in my pharmacy." },
  { name: "Blessing Ogundipe", role: "Patient", city: "Port Harcourt", quote: "I care for my elderly father from Port Harcourt while he lives in the village. We join the same consultation and I hear the doctor myself." },
  { name: "Dr. Fatima Suleiman", role: "Consultant Physician", city: "Kaduna", quote: "Verification was thorough — they checked my MDCN folio properly. That rigour is exactly why patients trust the platform." },
];

export function Testimonials() {
  return (
    <section className="bg-brand-cream" aria-labelledby="testimonials-heading">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-20">
        <div className="max-w-2xl mx-auto text-center mb-12">
          <p className="text-[11px] uppercase tracking-[0.22em] text-accent font-bold">Testimonials</p>
          <h2 id="testimonials-heading" className="mt-3 text-3xl sm:text-4xl font-extrabold text-primary tracking-tight text-balance">
            Trusted by patients and practitioners across Nigeria
          </h2>
          <p className="text-muted-foreground mt-3">
            Real stories from the people using D-Coramed every day.
          </p>
        </div>
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {TESTIMONIALS.map((t) => (
            <figure key={t.name} className="h-full rounded-3xl bg-card border border-border p-6 shadow-soft flex flex-col">
              <Quote className="h-6 w-6 text-accent" aria-hidden="true" />
              <blockquote className="mt-3 text-sm leading-relaxed text-foreground/90 flex-1">“{t.quote}”</blockquote>
              <div className="mt-4 flex items-center gap-1 text-brand-gold" aria-label="Rated 5 out of 5">
                {Array.from({ length: 5 }).map((_, i) => <Star key={i} className="h-4 w-4 fill-current" />)}
              </div>
              <figcaption className="mt-3 border-t border-border pt-3">
                <div className="font-semibold text-primary text-sm">{t.name}</div>
                <div className="text-xs text-muted-foreground">{t.role} · {t.city}</div>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
