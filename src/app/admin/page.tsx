import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export default async function Admin() {
  const supabase = await createClient();

  const { data: cars } = await supabase.from("cars").select("status");
  const { data: sellers } = await supabase.from("profiles").select("id").eq("role", "seller");
  const { data: verifications } = await supabase.from("seller_verifications").select("status");
  const { count: newEnquiries } = await supabase.from("enquiries").select("*", { count: "exact", head: true }).eq("status", "new");

  const list = cars || [];
  const verificationList = verifications || [];

  const pendingCars = list.filter((car) => car.status === "pending").length;
  const soldCars = list.filter((car) => car.status === "sold").length;
  const pendingVerifications = verificationList.filter((item) => item.status === "pending").length;

  return (
    <main className="page container">
      <div className="eyebrow">CONTROL CENTRE</div>

      <h1 className="page-title">Administrator dashboard</h1>

      <p className="muted">
        Manage marketplace listings and seller submissions.
      </p>

      <div className="stats">
        <div className="stat">
          <strong>{list.length}</strong>
          <span>All listings</span>
        </div>

        <div className="stat">
          <strong>{pendingCars}</strong>
          <span>Pending vehicle review</span>
        </div>

        <div className="stat">
          <strong>{soldCars}</strong>
          <span>Sold vehicles</span>
        </div>

        <div className="stat">
          <strong>{sellers?.length || 0}</strong>
          <span>Seller accounts</span>
        </div>

        <div className="stat">
          <strong>{pendingVerifications}</strong>
          <span>Pending seller verification</span>
        </div>

        <div className="stat">
          <strong>{newEnquiries || 0}</strong>
          <span>New customer enquiries</span>
        </div>
      </div>

      <div className="actions">
        <Link className="btn" href="/admin/listings">
          Review vehicle listings →
        </Link>

        <Link className="btn secondary" href="/admin/sold">
          View sold vehicles →
        </Link>

        <Link className="btn secondary" href="/admin/verifications">
          Review seller verification →
        </Link>

        <Link className="btn secondary" href="/admin/enquiries">
          View customer enquiries →
        </Link>
      </div>
    </main>
  );
}
