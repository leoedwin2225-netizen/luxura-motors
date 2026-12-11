
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export default async function Dashboard() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return (
      <main className="page container">
        <h1>Please sign in</h1>
        <Link className="btn" href="/login">Login</Link>
      </main>
    );
  }

  const { data: cars } = await supabase
    .from("cars")
    .select("id,status")
    .eq("seller_id", user.id);

  const list = cars || [];

  return (
    <main className="page container">
      <div className="eyebrow">SELLER WORKSPACE</div>

      <h1 className="page-title">Your dashboard</h1>

      <p className="muted">
        Manage your vehicle listings and build buyer confidence.
      </p>

      <div className="stats">
        <div className="stat">
          <strong>{list.length}</strong>
          <span>Total listings</span>
        </div>

        <div className="stat">
          <strong>
            {list.filter((c) => c.status === "approved").length}
          </strong>
          <span>Published</span>
        </div>

        <div className="stat">
          <strong>
            {list.filter((c) => c.status === "pending").length}
          </strong>
          <span>Awaiting review</span>
        </div>
      </div>

      <div className="actions">
        <Link className="btn" href="/seller/add-car">
          ＋ Add a new car
        </Link>

        <Link className="btn secondary" href="/seller/my-listings">
          Manage my listings
        </Link>

        <Link className="btn secondary" href="/seller/verification">
          Seller verification
        </Link>
      </div>
    </main>
  );
}
