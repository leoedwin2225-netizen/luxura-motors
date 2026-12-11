import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import Link from "next/link";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "admin") {
    redirect("/seller/dashboard");
  }

  return (
    <>
      <div
        className="container"
        style={{
          paddingTop: 22,
          display: "flex",
          gap: 22,
          fontSize: 13,
          flexWrap: "wrap",
        }}
      >
        <Link className="link-gold" href="/admin">Overview</Link>
        <Link className="link-gold" href="/admin/add-car">Add a car</Link>
        <Link className="link-gold" href="/admin/listings">Review listings</Link>
        <Link className="link-gold" href="/admin/sold">Sold Vehicles</Link>
        <Link className="link-gold" href="/admin/verifications">Seller Verification</Link>
        <Link className="link-gold" href="/admin/enquiries">Customer Enquiries</Link>
      </div>
      {children}
    </>
  );
}
