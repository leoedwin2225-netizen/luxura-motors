
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import CarCard from "@/components/CarCard";
import type { Car } from "@/types/database";

type SellerSummary = {
  seller_name: string;
  member_since: string;
  approved_listings: number;
  is_verified: boolean;
};

export default async function Home() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("cars")
    .select("*")
    .eq("status", "approved")
    .order("created_at", { ascending: false })
    .limit(3);

  const cars = (data || []) as Car[];

  // Check verification status for each unique seller.
  const sellerIds = [...new Set(cars.map((car) => car.seller_id))];

  const sellerResults = await Promise.all(
    sellerIds.map(async (sellerId) => {
      const { data: summaryData } = await supabase
        .rpc("get_public_seller_summary", {
          p_seller_id: sellerId,
        })
        .maybeSingle();

      const summary = summaryData as unknown as SellerSummary | null;

      return [sellerId, summary?.is_verified === true] as const;
    })
  );

  const verifiedSellers = new Map(sellerResults);

  return (
    <>
      <section className="hero">
        <div className="hero-inner">
          <div className="eyebrow">THE ART OF THE AUTOMOBILE</div>

          <h1>
            Drive something
            <br />
            <em>extraordinary.</em>
          </h1>

          <p>
            A considered destination for exceptional pre-owned automobiles.
            Discover rare finds, remarkable craftsmanship and a better way
            to buy or sell.
          </p>

          <div className="actions">
            <Link className="btn" href="/inventory">
              Explore collection
            </Link>

            <Link className="btn secondary" href="/register">
              Sell your car
            </Link>
          </div>
        </div>
      </section>

      <section className="section container">
        <div className="section-head">
          <div>
            <div className="eyebrow">CURATED FOR YOU</div>
            <h2>Recently listed</h2>
          </div>

          <Link className="link-gold" href="/inventory">
            View all vehicles →
          </Link>
        </div>

        {error ? (
          <div className="empty">
            Unable to load vehicles. Please try again.
          </div>
        ) : cars.length ? (
          <div className="grid">
            {cars.map((car) => (
              <CarCard
                key={car.id}
                car={car}
                sellerVerified={
                  verifiedSellers.get(car.seller_id) === true
                }
              />
            ))}
          </div>
        ) : (
          <div className="empty">
            Our collection is being curated. Be the first to{" "}
            <Link className="link-gold" href="/register">
              list a vehicle
            </Link>
            .
          </div>
        )}
      </section>

      <section className="section" style={{ background: "#111" }}>
        <div className="container grid">
          <div>
            <div className="eyebrow">FOR SELLERS</div>
            <h2>
              Give your car
              <br />
              the stage it deserves.
            </h2>
          </div>

          <div className="muted">
            Create a seller account, upload your vehicle details and
            photographs, and manage your listing from one simple dashboard.
            Our team reviews seller submissions before they appear in the
            public collection.
          </div>

          <div>
            <Link className="btn" href="/register">
              Start selling →
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
