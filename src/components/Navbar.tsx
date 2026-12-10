import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
export default async function Navbar() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  let role = "seller";
  if (user) { const { data } = await supabase.from("profiles").select("role").eq("id", user.id).single(); role = data?.role || "seller"; }
  return <header className="nav"><Link href="/" className="brand">LUXURA <span>MOTORS</span></Link><nav><Link href="/inventory">Explore Cars</Link>{user ? <><Link href={role === "admin" ? "/admin" : "/seller/dashboard"}>{role === "admin" ? "Admin" : "Seller"} Dashboard</Link><form action="/auth/signout" method="post"><button className="nav-cta">Sign out</button></form></> : <><Link href="/login">Sign in</Link><Link href="/register" className="nav-cta">List your car</Link></>}</nav></header>;
}
