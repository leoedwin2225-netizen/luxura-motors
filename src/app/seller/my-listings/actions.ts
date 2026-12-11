"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export async function markCarAsSold(formData: FormData) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("You must be signed in.");
  }

  const carId = String(formData.get("carId") || "");

  if (!carId) {
    throw new Error("Vehicle ID is missing.");
  }

  const { error } = await supabase.rpc("mark_car_sold", {
    p_car_id: carId,
  });

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/seller/my-listings");
  revalidatePath("/seller/dashboard");
  revalidatePath("/inventory");
  revalidatePath("/admin");
}
