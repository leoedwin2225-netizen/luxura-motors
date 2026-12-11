"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function updateEnquiryStatus(formData: FormData) {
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

  const enquiryId = String(formData.get("enquiryId") || "");
  const status = String(formData.get("status") || "");

  if (!enquiryId) {
    throw new Error("Enquiry ID is missing.");
  }

  if (!["new", "contacted", "closed"].includes(status)) {
    throw new Error("Invalid enquiry status.");
  }

  const { error } = await supabase
    .from("enquiries")
    .update({ status })
    .eq("id", enquiryId);

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/admin");
  revalidatePath("/admin/enquiries");
}
