
"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function reviewSellerVerification(formData: FormData) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("You must be signed in.");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "admin") {
    throw new Error("Administrator access required.");
  }

  const verificationId = String(
    formData.get("verificationId") || ""
  );

  const decision = String(formData.get("decision") || "");

  const rejectionReason = String(
    formData.get("rejectionReason") || ""
  ).trim();

  if (!verificationId) {
    throw new Error("Verification ID is missing.");
  }

  if (decision !== "verified" && decision !== "rejected") {
    throw new Error("Invalid review decision.");
  }

  if (decision === "rejected" && !rejectionReason) {
    throw new Error("Please provide a rejection reason.");
  }

  // Only pending or rejected requests may be reviewed.
  const { data: existing, error: fetchError } = await supabase
    .from("seller_verifications")
    .select("id, status, id_document_path")
    .eq("id", verificationId)
    .maybeSingle();

  if (fetchError || !existing) {
    throw new Error("Verification request could not be found.");
  }

  if (!["pending", "rejected"].includes(existing.status)) {
    throw new Error("This verification has already been completed.");
  }

  if (decision === "verified" && !existing.id_document_path) {
    throw new Error("Cannot approve without an identity document.");
  }

  const { data: updated, error: updateError } = await supabase
    .from("seller_verifications")
    .update({
      status: decision,
      rejection_reason:
        decision === "rejected" ? rejectionReason : null,
      reviewed_by: user.id,
      reviewed_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq("id", verificationId)
    .in("status", ["pending", "rejected"])
    .select("id")
    .maybeSingle();

  if (updateError) {
    throw new Error(updateError.message);
  }

  if (!updated) {
    throw new Error("The request changed or was already reviewed. Refresh the page.");
  }

  revalidatePath("/admin");
  revalidatePath("/admin/verifications");
  revalidatePath("/seller/verification");
}
