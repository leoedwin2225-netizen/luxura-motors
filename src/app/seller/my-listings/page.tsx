import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { money } from "@/lib/format";
import { markCarAsSold } from "./actions";

export default async function MyListings() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  const { data: cars } = await supabase
    .from("cars")
    .select("*")
    .eq("seller_id", user.id)
    .order("created_at", { ascending: false });

  return (
    <main className="page container">
      <div className="eyebrow">SELLER WORKSPACE</div>

      <h1 className="page-title">My listings</h1>

      <div className="actions">
        <Link className="btn" href="/seller/add-car">
          + Add a car
        </Link>
      </div>

      {cars?.length ? (
        <div className="table-wrap" style={{ marginTop: 25 }}>
          <table className="table">
            <thead>
              <tr>
                <th>Vehicle</th>
                <th>Price</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {cars.map((car) => (
                <tr key={car.id}>
                  <td>{car.title}</td>

                  <td>{money(car.price)}</td>

                  <td>
                    <span className="pill">
                      {car.status}
                    </span>
                  </td>

                  <td>
                    <div
                      style={{
                        display: "flex",
                        gap: 12,
                        alignItems: "center",
                        flexWrap: "wrap",
                      }}
                    >
                      {car.status !== "sold" && (
                        <Link
                          className="link-gold"
                          href={`/seller/edit-car/${car.id}`}
                        >
                          Edit
                        </Link>
                      )}

                      {car.status === "approved" && (
                        <form action={markCarAsSold}>
                          <input
                            type="hidden"
                            name="carId"
                            value={car.id}
                          />

                          <button
                            className="btn secondary"
                            type="submit"
                          >
                            Mark as Sold
                          </button>
                        </form>
                      )}

                      {car.status === "sold" && (
                        <span className="muted">
                          Vehicle sold
                        </span>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="empty">
          You have not listed a car yet.
        </div>
      )}
    </main>
  );
}
