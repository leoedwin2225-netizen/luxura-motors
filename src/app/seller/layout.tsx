
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function SellerLayout({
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

  const isAdmin = profile?.role === "admin";

  return (
    <>
      <div
        className="container"
        style={{
          paddingTop: 22,
          display: "flex",
          gap: 22,
          flexWrap: "wrap",
          fontSize: 13,
        }}
      >
        {isAdmin ? (
          <>
            <Link className="link-gold" href="/admin">
              Admin Dashboard
            </Link>
            <Link className="link-gold" href="/seller/verification">
              My Seller Verification
            </Link>
            <Link className="link-gold" href="/seller/add-car">
              Add a car
            </Link>
          </>
        ) : (
          <>
            <Link className="link-gold" href="/seller/dashboard">
              Overview
            </Link>
            <Link className="link-gold" href="/seller/add-car">
              Add a car
            </Link>
            <Link className="link-gold" href="/seller/my-listings">
              My listings
            </Link>
            <Link className="link-gold" href="/seller/verification">
              Seller verification
            </Link>
          </>
        )}
      </div>

      {children}
    </>
  );
}
