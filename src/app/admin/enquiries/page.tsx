import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { money } from "@/lib/format";
import { updateEnquiryStatus } from "./actions";

export default async function AdminEnquiries() {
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

  if (profile?.role !== "admin") redirect("/");

  const { data: enquiries, error } = await supabase
    .from("enquiries")
    .select(`
      id,
      car_id,
      name,
      email,
      phone,
      message,
      status,
      created_at,
      cars (
        title,
        brand,
        model,
        year,
        price
      )
    `)
    .order("created_at", { ascending: false });

  if (error) {
    return (
      <main className="page container">
        <div className="eyebrow">CONTROL CENTRE</div>
        <h1 className="page-title">Customer enquiries</h1>
        <p className="muted">{error.message}</p>
        <Link className="btn secondary" href="/admin">
          Back to dashboard
        </Link>
      </main>
    );
  }

  const records = enquiries || [];

  const newCount = records.filter(
    (item) => item.status === "new"
  ).length;

  const contactedCount = records.filter(
    (item) => item.status === "contacted"
  ).length;

  const closedCount = records.filter(
    (item) => item.status === "closed"
  ).length;

  return (
    <main className="page container">
      <div className="eyebrow">CONTROL CENTRE</div>

      <h1 className="page-title">Customer enquiries</h1>

      <p className="muted">
        Review customer interest, contact potential buyers and manage
        enquiry progress.
      </p>

      <div className="stats">
        <div className="stat">
          <strong>{records.length}</strong>
          <span>All enquiries</span>
        </div>

        <div className="stat">
          <strong>{newCount}</strong>
          <span>New enquiries</span>
        </div>

        <div className="stat">
          <strong>{contactedCount}</strong>
          <span>Contacted</span>
        </div>

        <div className="stat">
          <strong>{closedCount}</strong>
          <span>Closed</span>
        </div>
      </div>

      <div className="actions">
        <Link className="btn secondary" href="/admin">
          Back to dashboard
        </Link>
      </div>

      {records.length === 0 ? (
        <div className="empty">
          No customer enquiries have been submitted yet.
        </div>
      ) : (
        <div className="listing-list">
          {records.map((item) => {
            const car = Array.isArray(item.cars)
              ? item.cars[0]
              : item.cars;

            return (
              <article className="listing-row" key={item.id}>
                <div>
                  <div className="eyebrow">
                    CUSTOMER ENQUIRY
                  </div>

                  <h2 style={{ marginTop: 8 }}>
                    {item.name}
                  </h2>

                  <p className="muted">
                    Email:{" "}
                    <a
                      className="link-gold"
                      href={`mailto:${encodeURIComponent(item.email)}`}
                    >
                      {item.email}
                    </a>
                  </p>

                  <p className="muted">
                    Phone:{" "}
                    <a
                      className="link-gold"
                      href={`tel:${item.phone.replace(/[^\d+]/g, "")}`}
                    >
                      {item.phone}
                    </a>
                  </p>

                  <div
                    style={{
                      borderTop: "1px solid #39342a",
                      marginTop: 18,
                      paddingTop: 16,
                    }}
                  >
                    <div className="eyebrow">
                      VEHICLE OF INTEREST
                    </div>

                    {car ? (
                      <>
                        <h3 style={{ marginTop: 8 }}>
                          {car.title}
                        </h3>

                        <p className="muted">
                          {car.brand} · {car.model} · {car.year}
                        </p>

                        <p style={{ color: "#e4c98f" }}>
                          {money(car.price)}
                        </p>

                        <Link
                          className="link-gold"
                          href={`/cars/${item.car_id}`}
                        >
                          View vehicle
                        </Link>
                      </>
                    ) : (
                      <p className="muted">
                        Vehicle information is no longer available.
                      </p>
                    )}
                  </div>

                  <div
                    style={{
                      borderTop: "1px solid #39342a",
                      marginTop: 18,
                      paddingTop: 16,
                    }}
                  >
                    <div className="eyebrow">
                      CUSTOMER MESSAGE
                    </div>

                    <p
                      style={{
                        marginTop: 10,
                        whiteSpace: "pre-wrap",
                      }}
                    >
                      {item.message}
                    </p>
                  </div>

                  <p className="muted" style={{ fontSize: 12 }}>
                    Submitted:{" "}
                    {new Date(item.created_at).toLocaleString("en-IN", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </p>

                  <p className="muted">
                    Current status:{" "}
                    <span className="pill">
                      {item.status.toUpperCase()}
                    </span>
                  </p>

                  <div className="actions">
                    {item.status !== "contacted" && (
                      <form action={updateEnquiryStatus}>
                        <input
                          type="hidden"
                          name="enquiryId"
                          value={item.id}
                        />
                        <input
                          type="hidden"
                          name="status"
                          value="contacted"
                        />
                        <button className="btn" type="submit">
                          Mark as contacted
                        </button>
                      </form>
                    )}

                    {item.status !== "closed" && (
                      <form action={updateEnquiryStatus}>
                        <input
                          type="hidden"
                          name="enquiryId"
                          value={item.id}
                        />
                        <input
                          type="hidden"
                          name="status"
                          value="closed"
                        />
                        <button
                          className="btn secondary"
                          type="submit"
                        >
                          Close enquiry
                        </button>
                      </form>
                    )}

                    {item.status !== "new" && (
                      <form action={updateEnquiryStatus}>
                        <input
                          type="hidden"
                          name="enquiryId"
                          value={item.id}
                        />
                        <input
                          type="hidden"
                          name="status"
                          value="new"
                        />
                        <button
                          className="btn secondary"
                          type="submit"
                        >
                          Reopen enquiry
                        </button>
                      </form>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}
