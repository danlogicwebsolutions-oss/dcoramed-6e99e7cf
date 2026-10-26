export const SETTLED_BOOKING_PAYMENTS = ["paid", "successful"];

/** Existing bookings use scheduled for a paid appointment awaiting its doctor. */
export function onlineConsultationStatus(status: string, paymentStatus: string) {
  if (!SETTLED_BOOKING_PAYMENTS.includes(paymentStatus)) return null;
  return status === "scheduled" ? "awaiting_doctor" : null;
}

export function canJoinHospitalConsultation(row: { status: string; hospitalId: string }, hospitalId: string | null) {
  return Boolean(hospitalId && row.hospitalId === hospitalId && row.status === "awaiting_doctor");
}

export function verifiedBookingStatus(status: string) {
  return status === "pending_payment" ? "scheduled" : status;
}

export function canCompletePaidConsultation(status: string, paymentStatus: string, scheduledAt: string | null, now: number) {
  return SETTLED_BOOKING_PAYMENTS.includes(paymentStatus)
    && ["scheduled", "in_progress"].includes(status)
    && scheduledAt !== null && Date.parse(scheduledAt) <= now;
}