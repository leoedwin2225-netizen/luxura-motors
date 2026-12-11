
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import SellerVerificationForm from "@/components/SellerVerificationForm";

export default async function SellerVerificationPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return (
      <main className="page container">
        <h1>Please sign in</h1>
        <Link className="btn" href="/login">
          Login
        </Link>
      </main>
    );
  }

  return (
    <main className="page container">
      <div className="eyebrow">SELLER WORKSPACE</div>

      <h1 className="page-title">Seller verification</h1>

      <p className="muted">
        Verify your identity to build buyer confidence in your
        LUXURA MOTORS seller profile.
      </p>

      <SellerVerificationForm />

      <div className="actions">
        <Link className="btn secondary" href="/seller/dashboard">
          Back to dashboard
        </Link>
      </div>
    </main>
  );
}
