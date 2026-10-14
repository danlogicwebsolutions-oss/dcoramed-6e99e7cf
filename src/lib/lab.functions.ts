import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";

const decideSchema = z.object({
  orderId: z.string().uuid(),
  decision: z.enum(["accept", "reject"]),
  reason: z.string().max(400).optional(),
});
const collectSchema = z.object({ orderId: z.string().uuid() });
const resultSchema = z.object({
  orderId: z.string().uuid(),
  resultPath: z.string().min(3).max(400),
  resultNotes: z.string().max(2000).optional(),
});
const viewSchema = z.object({ orderId: z.string().uuid() });

/** Lab accepts or rejects an incoming order. Rejections must carry a reason. */
export const decideLabOrder = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => decideSchema.parse(d))
  .handler(async ({ data, context }) => {
    const lib = await import("@/lib/lab.server");
    await lib.assertLabStaff(context.userId);
    const order = await lib.loadLabOrder(data.orderId);
    if (order.status === "completed") throw new Error("This order is already completed.");

    if (data.decision === "reject") {
      if (!data.reason) throw new Error("Add a reason so the ordering clinician can resubmit.");
      await lib.updateLabOrder(order.id, {
        status: "rejected",
        rejection_reason: data.reason,
        lab_user_id: context.userId,
      });
      await lib.notifyLab([order.provider_user_id, order.patient_user_id], {
        orderId: order.id, bookingId: order.booking_id, kind: "lab_rejected",
        title: "Lab request declined",
        body: "A diagnostic lab could not process a request. Open your lab orders for the next step.",
      });
      return { ok: true, status: "rejected" };
    }

    await lib.updateLabOrder(order.id, {
      status: "accepted", accepted_at: new Date().toISOString(), lab_user_id: context.userId, rejection_reason: null,
    });
    await lib.notifyLab([order.patient_user_id, order.provider_user_id], {
      orderId: order.id, bookingId: order.booking_id, kind: "lab_accepted",
      title: "Lab request accepted",
      body: "A diagnostic lab accepted a request. You will be notified when it is ready.",
    });
    return { ok: true, status: "accepted" };
  });

/** Lab confirms the sample has been collected from the patient. */
export const markSampleCollected = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => collectSchema.parse(d))
  .handler(async ({ data, context }) => {
    const lib = await import("@/lib/lab.server");
    await lib.assertLabStaff(context.userId);
    const order = await lib.loadLabOrder(data.orderId);
    await lib.updateLabOrder(order.id, {
      status: "sample_collected", sample_collected_at: new Date().toISOString(), lab_user_id: context.userId,
    });
    await lib.notifyLab([order.patient_user_id, order.provider_user_id], {
      orderId: order.id, bookingId: order.booking_id, kind: "lab_sample",
      title: "Sample collected",
      body: "Your sample is now with the laboratory. Results follow shortly.",
    });
    return { ok: true };
  });

/** Lab publishes the finished report (file already uploaded to the private bucket). */
export const publishLabResult = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => resultSchema.parse(d))
  .handler(async ({ data, context }) => {
    const lib = await import("@/lib/lab.server");
    await lib.assertLabStaff(context.userId);
    const order = await lib.loadLabOrder(data.orderId);
    if (!data.resultPath.startsWith(`${order.id}/`)) {
      throw new Error("Result file does not belong to this order.");
    }
    await lib.updateLabOrder(order.id, {
      status: "completed",
      result_path: data.resultPath,
      result_notes: data.resultNotes ?? null,
      result_uploaded_at: new Date().toISOString(),
      lab_user_id: context.userId,
    });
    await lib.notifyLab([order.patient_user_id, order.provider_user_id], {
      orderId: order.id, bookingId: order.booking_id, kind: "lab_result",
      title: "Lab result ready",
      body: "A diagnostic report is now available in your lab orders.",
    });
    return { ok: true };
  });

/**
 * Update a published lab order's result notes and doctor review comment.
 * Only lab staff or platform admins may edit a published result.
 */
export const updateLabOrder = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({
    orderId: z.string().uuid(),
    resultNotes: z.string().max(2000).optional(),
    doctorReviewNote: z.string().max(2000).optional(),
  }).parse(d))
  .handler(async ({ data, context }) => {
    const lib = await import("@/lib/lab.server");
    const order = await lib.loadLabOrder(data.orderId);
    if (order.status !== "completed") {
      throw new Error("Only published results can be updated.");
    }
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: owner } = await supabaseAdmin.from("lab_orders").select("lab_user_id").eq("id", order.id).maybeSingle();
    const isAdmin = await lib.hasRole(context.userId, "platform_admin");
    const isAssignedLab = Boolean(owner?.lab_user_id) && owner?.lab_user_id === context.userId;
    const isOrderingDoctor = order.provider_user_id === context.userId;
    const patch: Record<string, unknown> = {};
    if (data.resultNotes !== undefined) {
      if (!isAdmin && !isAssignedLab) throw new Error("Only the lab that published this result can edit it.");
      patch.result_notes = data.resultNotes;
    }
    if (data.doctorReviewNote !== undefined) {
      if (!isAdmin && !isOrderingDoctor && !isAssignedLab) throw new Error("Only the ordering doctor can add a review note.");
      patch.doctor_review_note = data.doctorReviewNote;
    }
    if (Object.keys(patch).length === 0) return { ok: true };
    await lib.updateLabOrder(order.id, patch);
    await lib.notifyLab([order.patient_user_id, order.provider_user_id], {
      orderId: order.id, bookingId: order.booking_id, kind: "lab_result_updated",
      title: "Lab result updated",
      body: "A lab result has been updated. Open your lab orders for the latest version.",
    });
    return { ok: true };
  });

/** Short-lived signed link to a report, for the patient, ordering doctor, lab or admin. */
export const getLabResultLink = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => viewSchema.parse(d))
  .handler(async ({ data, context }) => {
    const lib = await import("@/lib/lab.server");
    const order = await lib.loadLabOrder(data.orderId);
    const isParty =
      order.patient_user_id === context.userId ||
      order.provider_user_id === context.userId ||
      (await lib.hasRole(context.userId, "lab_admin")) ||
      (await lib.hasRole(context.userId, "platform_admin"));
    if (!isParty) throw new Error("You do not have access to this report.");
    if (!order.result_path) throw new Error("No report has been uploaded yet.");

    const { logMedicalAccessInternal } = await import("@/lib/lab.audit.server");
    await logMedicalAccessInternal(context.userId, order);

    return { url: await lib.signResult(order.result_path) };
  });
