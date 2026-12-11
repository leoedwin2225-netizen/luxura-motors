
"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Verification = {
  id: string;
  id_document_type: string | null;
  id_document_path: string | null;
  address_document_path: string | null;
  status: "pending" | "verified" | "rejected";
  rejection_reason: string | null;
};

export default function SellerVerificationForm() {
  const [verification, setVerification] = useState<Verification | null>(null);
  const [documentType, setDocumentType] = useState("Aadhaar");
  const [idFile, setIdFile] = useState<File | null>(null);
  const [addressFile, setAddressFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function loadVerification() {
      const supabase = createClient();

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setError("Please sign in again.");
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("seller_verifications")
        .select("*")
        .eq("seller_id", user.id)
        .maybeSingle();

      if (error) {
        setError(error.message);
      } else if (data) {
        setVerification(data as Verification);
        setDocumentType(data.id_document_type || "Aadhaar");
      }

      setLoading(false);
    }

    loadVerification();
  }, []);

  async function uploadDocument(
    supabase: ReturnType<typeof createClient>,
    userId: string,
    file: File,
    category: string
  ) {
    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "application/pdf",
    ];

    if (!allowedTypes.includes(file.type)) {
      throw new Error("Use JPG, PNG, WebP or PDF documents.");
    }

    if (file.size > 10 * 1024 * 1024) {
      throw new Error("Each document must be smaller than 10 MB.");
    }

    const safeName = file.name.replace(/[^a-zA-Z0-9.-]/g, "_");

    const path = `${userId}/seller/${category}-${crypto.randomUUID()}-${safeName}`;

    const { error } = await supabase.storage
      .from("verification-documents")
      .upload(path, file, { upsert: false });

    if (error) {
      throw new Error(error.message);
    }

    return path;
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setBusy(true);
    setError("");
    setMessage("");

    try {
      if (verification?.status === "verified") {
        throw new Error("Your seller identity is already verified.");
      }

      if (!idFile && !verification?.id_document_path) {
        throw new Error("Please upload your identity document.");
      }

      const supabase = createClient();

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        throw new Error("Please sign in again.");
      }

      let idPath = verification?.id_document_path || null;
      let addressPath = verification?.address_document_path || null;

      if (idFile) {
        idPath = await uploadDocument(
          supabase,
          user.id,
          idFile,
          "identity"
        );
      }

      if (addressFile) {
        addressPath = await uploadDocument(
          supabase,
          user.id,
          addressFile,
          "address"
        );
      }

      const row = {
        seller_id: user.id,
        id_document_type: documentType,
        id_document_path: idPath,
        address_document_path: addressPath,
        status: "pending" as const,
        rejection_reason: null,
        reviewed_by: null,
        reviewed_at: null,
        updated_at: new Date().toISOString(),
      };

      const result = verification
        ? await supabase
            .from("seller_verifications")
            .update(row)
            .eq("id", verification.id)
            .select()
            .single()
        : await supabase
            .from("seller_verifications")
            .insert(row)
            .select()
            .single();

      if (result.error) {
        throw new Error(result.error.message);
      }

      // Store the actual database record, including its ID.
      setVerification(result.data as Verification);

      setIdFile(null);
      setAddressFile(null);

      setMessage(
        "Your documents have been submitted for admin review."
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return <p className="muted">Loading verification details...</p>;
  }

  return (
    <div className="form-card">
      <h2>Seller identity verification</h2>

      <p className="muted">
        Submit your identity document for admin review.
      </p>

      {verification && (
        <p>
          <strong>Verification status: </strong>
          {verification.status === "verified"
            ? "Verified"
            : verification.status === "rejected"
              ? "Rejected"
              : "Pending review"}
        </p>
      )}

      {verification?.status === "verified" ? (
        <p className="success">
          Your seller identity has been verified.
        </p>
      ) : (
        <form onSubmit={submit}>
          <div className="field">
            <label>Identity document type</label>

            <select
              value={documentType}
              onChange={(e) => setDocumentType(e.target.value)}
            >
              <option value="Aadhaar">Aadhaar</option>
              <option value="Driving Licence">Driving Licence</option>
              <option value="Passport">Passport</option>
              <option value="Voter ID">Voter ID</option>
            </select>
          </div>

          <div className="field">
            <label>Identity document (required)</label>

            <input
              type="file"
              accept=".jpg,.jpeg,.png,.webp,.pdf"
              onChange={(e) =>
                setIdFile(e.target.files?.[0] || null)
              }
            />

            {verification?.id_document_path && (
              <small className="muted">
                An identity document is already uploaded.
              </small>
            )}
          </div>

          <div className="field">
            <label>Address proof (optional)</label>

            <input
              type="file"
              accept=".jpg,.jpeg,.png,.webp,.pdf"
              onChange={(e) =>
                setAddressFile(e.target.files?.[0] || null)
              }
            />
          </div>

          <small className="muted">
            JPG, PNG, WebP or PDF. Maximum 10 MB per document.
            Documents are stored privately, not on public listings.
          </small>

          {verification?.status === "rejected" &&
            verification.rejection_reason && (
              <p className="error">
                Admin feedback: {verification.rejection_reason}
              </p>
            )}

          {error && <p className="error">{error}</p>}

          {message && <p className="success">{message}</p>}

          <div className="actions">
            <button className="btn" disabled={busy}>
              {busy
                ? "Submitting..."
                : "Submit for verification"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
