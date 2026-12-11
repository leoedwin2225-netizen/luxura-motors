import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { money } from "@/lib/format";

export default async function AdminSoldVehicles() {
  const supabase = await createClient();

  const { data: cars, error } = await supabase
    .from("cars")
    .select(`
      id,
      title,
      brand,
      model,
      year,
      price,
      location,
      sold_at,
      seller_id,
      profiles (
        email,
        full_name
      )
    `)
    .eq("status", "sold")
    .order("sold_at", { ascending: false, nullsFirst: false });

  if (error) {
    return (
      <main className="page container">
        <div className="eyebrow">MARKETPLACE MANAGEMENT</div>
        <h1 className="page-title">Sold vehicles</h1>
        <p className="muted">{error.message}</p>
        <Link className="btn secondary" href="/admin">
          Back to dashboard
        </Link>
      </main>
    );
  }

  const records = cars || [];

  const totalValue = records.reduce(
    (total, car) => total + Number(car.price || 0),
    0
  );

  return (
    <main className="page container">
      <div className="eyebrow">MARKETPLACE MANAGEMENT</div>

      <h1 className="page-title">Sold vehicles</h1>

      <p className="muted">
        Review vehicles marked as sold by sellers across LUXURA MOTORS.
      </p>

      <div className="stats">
        <div className="stat">
          <strong>{records.length}</strong>
          <span>Total sold vehicles</span>
        </div>

        <div className="stat">
          <strong>{money(totalValue)}</strong>
          <span>Total listed value of sold vehicles</span>
        </div>
      </div>

      <div className="actions">
        <Link className="btn secondary" href="/admin">
          Back to dashboard
        </Link>

        <Link className="btn secondary" href="/admin/listings">
          Review all listings
        </Link>
      </div>

      {records.length === 0 ? (
        <div className="empty">
          No vehicles have been marked as sold yet.
        </div>
      ) : (
        <div className="table-wrap" style={{ marginTop: 25 }}>
          <table className="table">
            <thead>
              <tr>
                <th>Vehicle</th>
                <th>Seller</th>
                <th>Listed price</th>
                <th>Location</th>
                <th>Date sold</th>
              </tr>
            </thead>

            <tbody>
              {records.map((car) => {
                const seller = Array.isArray(car.profiles)
                  ? car.profiles[0]
                  : car.profiles;

                return (
                  <tr key={car.id}>
                    <td>
                      <strong>{car.title}</strong>
                      <br />
                      <small className="muted">
                        {car.brand} · {car.model} · {car.year}
                      </small>
                    </td>

                    <td>
                      {seller?.full_name || seller?.email || "Unknown"}
                      {seller?.full_name && (
                        <>
                          <br />
                          <small className="muted">
                            {seller.email || ""}
                          </small>
                        </>
                      )}
                    </td>

                    <td>{money(car.price)}</td>

                    <td>{car.location}</td>

                    <td>
                      {car.sold_at
                        ? new Date(car.sold_at).toLocaleString("en-IN", {
                            dateStyle: "medium",
                            timeStyle: "short",
                          })
                        : "Date not recorded"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
