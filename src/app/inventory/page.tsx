
import { createClient } from "@/lib/supabase/server";
import CarCard from "@/components/CarCard";
import type { Car } from "@/types/database";

type SellerSummary = {
  seller_name: string;
  member_since: string;
  approved_listings: number;
  is_verified: boolean;
};

export default async function Inventory({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await searchParams;
  const supabase = await createClient();

  let query = supabase
    .from("cars")
    .select("*")
    .eq("status", "approved")
    .order("created_at", { ascending: false });

  if (q) {
    query = query.or(
      `title.ilike.%${q}%,brand.ilike.%${q}%,model.ilike.%${q}%`
    );
  }

  const { data, error } = await query;
  const cars = (data || []) as Car[];

  // Check each unique seller once.
  const sellerIds = [...new Set(cars.map((car) => car.seller_id))];

  const sellerResults = await Promise.all(
    sellerIds.map(async (sellerId) => {
      const { data: summaryData } = await supabase
        .rpc("get_public_seller_summary", {
          p_seller_id: sellerId,
        })
        .maybeSingle();

      const summary = summaryData as SellerSummary | null;

      return [sellerId, summary?.is_verified === true] as const;
    })
  );

  const verifiedSellers = new Map(sellerResults);

  return (
    <main className="page container">
      <div className="page-head">
        <div className="eyebrow">THE COLLECTION</div>

        <h1 className="page-title">Explore automobiles</h1>

        <p className="muted">
          Discover exceptional vehicles from verified marketplace listings.
        </p>
      </div>

      <form className="filters">
        <input
          name="q"
          defaultValue={q}
          placeholder="Search make or model..."
        />

        <button className="btn">Search</button>
      </form>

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
              sellerVerified={verifiedSellers.get(car.seller_id) === true}
            />
          ))}
        </div>
      ) : (
        <div className="empty">
          No approved vehicles found. Try another search or check back soon.
        </div>
      )}
    </main>
  );
}
