
import { notFound } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { money, number } from "@/lib/format";
import EnquiryForm from "@/components/EnquiryForm";

export default async function CarDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: car } = await supabase
    .from("cars")
    .select("*")
    .eq("id", id)
    .eq("status", "approved")
    .single();

  if (!car) {
    notFound();
  }

  // Fetch the seller's public verification summary.
  const { data: sellerSummaryData } = await supabase
    .rpc("get_public_seller_summary", {
      p_seller_id: car.seller_id,
    })
    .maybeSingle();

  // Explicitly define the returned data shape for TypeScript.
  const sellerSummary = sellerSummaryData as {
    seller_name: string;
    member_since: string;
    approved_listings: number;
    is_verified: boolean;
  } | null;

  return (
    <main className="page container">
      <div className="eyebrow">LUXURA MOTORS COLLECTION</div>

      <h1 className="page-title">{car.title}</h1>

      <div className="detail-grid">
        <div className="detail-main">
          {car.images?.length ? (
            <>
              <img src={car.images[0]} alt={car.title} />

              <div className="thumbs">
                {car.images.slice(1).map((img: string, i: number) => (
                  <img
                    key={i}
                    src={img}
                    alt={`${car.title} view ${i + 2}`}
                  />
                ))}
              </div>
            </>
          ) : (
            <div className="empty">No photos supplied</div>
          )}

          <section className="section">
            <h2>Vehicle overview</h2>

            <p className="muted">{car.description}</p>

            <div className="specs">
              {[
                ["Make", car.brand],
                ["Model", car.model],
                ["Year", car.year],
                ["Mileage", `${number(car.mileage)} km`],
                ["Fuel", car.fuel],
                ["Transmission", car.transmission],
                ["Body type", car.body_type],
                ["Condition", car.condition],
                ["Location", car.location],
              ].map(([k, v]) => (
                <div className="spec" key={k}>
                  <small>{k}</small>
                  <strong>{v}</strong>
                </div>
              ))}
            </div>
          </section>
        </div>

        <aside className="panel" style={{ height: "fit-content" }}>
          <div className="eyebrow">ASKING PRICE</div>

          <h2 style={{ fontSize: 34, color: "#e4c98f" }}>
            {money(car.price)}
          </h2>

          <p className="muted">
            Interested in this vehicle? Contact the seller to arrange a
            viewing and discuss the details.
          </p>

          <EnquiryForm
            carId={car.id}
            carTitle={car.title}
          />

          <div
            style={{
              borderTop: "1px solid #39342a",
              marginTop: 24,
              paddingTop: 22,
            }}
          >
            <div className="eyebrow">SELLER CREDIBILITY</div>

            {sellerSummary?.is_verified ? (
              <>
                <div
                  style={{
                    display: "inline-block",
                    marginTop: 12,
                    marginBottom: 14,
                    padding: "7px 11px",
                    border: "1px solid #9b8150",
                    color: "#e4c98f",
                    fontSize: 11,
                    fontWeight: 700,
                    letterSpacing: 1.1,
                  }}
                >
                  ✓ IDENTITY VERIFIED
                </div>

                <h3 style={{ marginBottom: 12 }}>
                  {sellerSummary.seller_name}
                </h3>

                <p className="muted" style={{ fontSize: 13 }}>
                  Member since{" "}
                  {new Date(sellerSummary.member_since).toLocaleDateString(
                    "en-IN",
                    {
                      month: "long",
                      year: "numeric",
                    }
                  )}
                </p>

                <p className="muted" style={{ fontSize: 13 }}>
                  Approved listings: {sellerSummary.approved_listings}
                </p>

                <p className="muted" style={{ fontSize: 11 }}>
                  Seller identity documents have been reviewed by Luxura
                  Motors.
                </p>
              </>
            ) : (
              <p className="muted" style={{ fontSize: 13, marginTop: 12 }}>
                Seller verification information is currently unavailable.
              </p>
            )}
          </div>

          <p className="muted" style={{ fontSize: 11, marginTop: 18 }}>
            Please verify vehicle documents, condition and ownership
            independently before purchase.
          </p>

          <Link href="/inventory" className="link-gold">
            ← Back to collection
          </Link>
        </aside>
      </div>
    </main>
  );
}
