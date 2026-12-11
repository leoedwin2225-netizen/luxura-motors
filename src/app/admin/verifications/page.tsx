
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { reviewSellerVerification } from "./actions";

export default async function AdminVerifications() {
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

  const { data: verifications, error } = await supabase
    .from("seller_verifications")
    .select(`
      id,
      seller_id,
      id_document_type,
      id_document_path,
      address_document_path,
      status,
      rejection_reason,
      created_at
    `)
    .order("created_at", { ascending: false });

  if (error) {
    return (
      <main className="page container">
        <h1 className="page-title">Seller verification</h1>
        <p className="muted">{error.message}</p>
        <Link className="btn secondary" href="/admin">
          Back to dashboard
        </Link>
      </main>
    );
  }

  // Generate temporary links from the private storage bucket.
  const records = await Promise.all(
    (verifications || []).map(async (item) => {
      const [idDocument, addressDocument] = await Promise.all([
        item.id_document_path
          ? supabase.storage
              .from("verification-documents")
              .createSignedUrl(item.id_document_path, 60)
          : Promise.resolve({ data: null }),

        item.address_document_path
          ? supabase.storage
              .from("verification-documents")
              .createSignedUrl(item.address_document_path, 60)
          : Promise.resolve({ data: null }),
      ]);

      return {
        ...item,
        idDocumentUrl: idDocument.data?.signedUrl || null,
        addressDocumentUrl: addressDocument.data?.signedUrl || null,
      };
    })
  );

  return (
    <main className="page container">
      <div className="eyebrow">CONTROL CENTRE</div>

      <h1 className="page-title">Seller verification</h1>

      <p className="muted">
        Review seller identity documents and verification status.
      </p>

      <div className="actions">
        <Link className="btn secondary" href="/admin">
          Back to dashboard
        </Link>
      </div>

      {records.length === 0 ? (
        <p className="muted">
          No seller verification requests have been submitted yet.
        </p>
      ) : (
        <div className="listing-list">
          {records.map((item) => (
            <article className="listing-row" key={item.id}>
              <div>
                <h2>Seller verification request</h2>

                <p className="muted">
                  Seller ID: {item.seller_id}
                </p>

                <p className="muted">
                  Document type: {item.id_document_type || "Not specified"}
                </p>

                <p className="muted">
                  Status: {item.status.toUpperCase()}
                </p>

                <p className="muted">
                  Submitted:{" "}
                  {new Date(item.created_at).toLocaleDateString("en-IN")}
                </p>

                {item.rejection_reason && (
                  <p className="muted">
                    Previous rejection reason: {item.rejection_reason}
                  </p>
                )}

                <div className="actions">
                  {item.idDocumentUrl ? (
                    <a
                      className="btn secondary"
                      href={item.idDocumentUrl}
                      target="_blank"
                      rel="noreferrer"
                    >
                      View ID document
                    </a>
                  ) : (
                    <span className="muted">ID document unavailable</span>
                  )}

                  {item.addressDocumentUrl ? (
                    <a
                      className="btn secondary"
                      href={item.addressDocumentUrl}
                      target="_blank"
                      rel="noreferrer"
                    >
                      View address document
                    </a>
                  ) : (
                    <span className="muted">Address document unavailable</span>
                  )}
                </div>

                {item.status !== "verified" && (
                  <div className="actions">
                    <form action={reviewSellerVerification}>
                      <input
                        type="hidden"
                        name="verificationId"
                        value={item.id}
                      />
                      <input
                        type="hidden"
                        name="decision"
                        value="verified"
                      />
                      <button className="btn" type="submit">
                        Approve seller
                      </button>
                    </form>

                    <form action={reviewSellerVerification}>
                      <input
                        type="hidden"
                        name="verificationId"
                        value={item.id}
                      />
                      <input
                        type="hidden"
                        name="decision"
                        value="rejected"
                      />
                      <label>
                        Rejection reason
                        <input
                          type="text"
                          name="rejectionReason"
                          required
                          placeholder="Explain why verification is rejected"
                        />
                      </label>
                      <button className="btn secondary" type="submit">
                        Reject seller
                      </button>
                    </form>
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
