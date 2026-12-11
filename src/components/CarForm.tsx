
"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Car } from "@/types/database";

export default function CarForm({
  car,
  isAdmin = false,
}: {
  car?: Car;
  isAdmin?: boolean;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [files, setFiles] = useState<FileList | null>(null);

  const existingImageCount = car?.images?.length ?? 0;

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");

    const formElement = e.currentTarget;
    const form = new FormData(formElement);
    const supabase = createClient();

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        setError("Please sign in again.");
        return;
      }

      // Admin-created cars are approved only when the admin
      // has an approved seller verification.
      let newCarStatus: "approved" | "pending" = "pending";

      if (isAdmin && !car) {
        const { data: verification, error: verificationError } =
          await supabase
            .from("seller_verifications")
            .select("status")
            .eq("seller_id", user.id)
            .maybeSingle();

        if (verificationError) {
          setError(
            "Could not check your seller verification: " +
              verificationError.message
          );
          return;
        }

        newCarStatus =
          verification?.status === "verified"
            ? "approved"
            : "pending";
      }

      // Preserve existing images when editing.
      const images: string[] = [...(car?.images ?? [])];

      if (files?.length) {
        for (const file of Array.from(files)) {
          if (
            !file.type.startsWith("image/") ||
            file.size > 8 * 1024 * 1024
          ) {
            setError("Choose image files smaller than 8 MB each.");
            return;
          }

          const safeName = file.name.replace(
            /[^a-zA-Z0-9.-]/g,
            "_"
          );

          const path = `${user.id}/${crypto.randomUUID()}-${safeName}`;

          const { error: uploadError } = await supabase.storage
            .from("car-images")
            .upload(path, file, { upsert: false });

          if (uploadError) {
            setError(uploadError.message);
            return;
          }

          const { data } = supabase.storage
            .from("car-images")
            .getPublicUrl(path);

          images.push(data.publicUrl);
        }
      }

      const row = {
        title: String(form.get("title")),
        brand: String(form.get("brand")),
        model: String(form.get("model")),
        year: Number(form.get("year")),
        price: Number(form.get("price")),
        mileage: Number(form.get("mileage")),
        fuel: String(form.get("fuel")),
        transmission: String(form.get("transmission")),
        body_type: String(form.get("body_type")),
        condition: String(form.get("condition")),
        location: String(form.get("location")),
        description: String(form.get("description")),
        images,
      };

      let result;

      if (car) {
        // Do not change the original seller_id when editing.
        // Admin edits preserve the existing listing status.
        // Seller edits return their listing to pending review.
        result = await supabase
          .from("cars")
          .update({
            ...row,
            ...(isAdmin ? {} : { status: "pending" }),
          })
          .eq("id", car.id);
      } else {
        result = await supabase.from("cars").insert({
          ...row,
          seller_id: user.id,
          status: newCarStatus,
        });
      }

      if (result.error) {
        setError(result.error.message);
        return;
      }

      if (car) {
        setMessage(
          isAdmin
            ? "Listing updated successfully."
            : "Listing updated and submitted for review."
        );
      } else if (isAdmin && newCarStatus === "approved") {
        setMessage("Car added and approved for publication.");
      } else if (isAdmin) {
        setMessage(
          "Car saved as pending. Submit your seller verification to become eligible for publication."
        );
      } else {
        setMessage("Your car has been submitted for admin approval.");
      }

      if (!car) {
        formElement.reset();
        setFiles(null);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "An unexpected error occurred."
      );
    } finally {
      setBusy(false);
    }
  }

  const field = (
    label: string,
    name: keyof Car,
    type = "text",
    required = true
  ) => (
    <div className="field">
      <label>{label}</label>
      <input
        name={name}
        type={type}
        required={required}
        defaultValue={car?.[name] as string | number | undefined}
      />
    </div>
  );

  return (
    <form className="form-card" onSubmit={submit}>
      <div className="form-grid">
        {field("Listing title", "title")}
        {field("Brand / make", "brand")}
        {field("Model", "model")}
        {field("Year", "year", "number")}
        {field("Asking price (INR)", "price", "number")}
        {field("Mileage (km)", "mileage", "number")}

        <div className="field">
          <label>Fuel type</label>
          <select name="fuel" defaultValue={car?.fuel || "Petrol"}>
            <option>Petrol</option>
            <option>Diesel</option>
            <option>Electric</option>
            <option>Hybrid</option>
            <option>CNG</option>
          </select>
        </div>

        <div className="field">
          <label>Transmission</label>
          <select
            name="transmission"
            defaultValue={car?.transmission || "Automatic"}
          >
            <option>Automatic</option>
            <option>Manual</option>
            <option>CVT</option>
            <option>DCT</option>
          </select>
        </div>

        <div className="field">
          <label>Body type</label>
          <select
            name="body_type"
            defaultValue={car?.body_type || "Sedan"}
          >
            {[
              "Sedan",
              "SUV",
              "Coupe",
              "Convertible",
              "Hatchback",
              "Sports",
              "MUV",
            ].map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </div>

        <div className="field">
          <label>Condition</label>
          <select
            name="condition"
            defaultValue={car?.condition || "Pre-owned"}
          >
            <option>Pre-owned</option>
            <option>Certified pre-owned</option>
            <option>New</option>
          </select>
        </div>

        {field("City / location", "location")}

        <div className="field full">
          <label>Description</label>
          <textarea
            name="description"
            required
            defaultValue={car?.description}
            placeholder="Describe condition, service history, features and ownership..."
          />
        </div>

        <div className="field full">
          <label>
            Vehicle photographs (multiple, max 8 MB each)
          </label>

          <input
            type="file"
            accept="image/*"
            multiple
            onChange={(e) => setFiles(e.target.files)}
          />

          <small className="muted">
            Upload clear exterior, interior, dashboard and detail photos.
            Existing photos are retained when no new files are selected.
          </small>

          {existingImageCount > 0 && (
            <small className="muted">
              {existingImageCount} existing image(s)
            </small>
          )}
        </div>
      </div>

      {error && <p className="error">{error}</p>}
      {message && <p className="success">{message}</p>}

      <div className="actions">
        <button className="btn" disabled={busy}>
          {busy
            ? "Saving..."
            : car
              ? "Save changes"
              : isAdmin
                ? "Add vehicle"
                : "Submit for approval"}
        </button>
      </div>
    </form>
  );
}
