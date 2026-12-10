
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

  // Safely calculate the number of existing images.
  const existingImageCount = car?.images?.length ?? 0;

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");

    const form = new FormData(e.currentTarget);
    const supabase = createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setError("Please sign in again.");
      setBusy(false);
      return;
    }

    // Keep existing images when editing a car.
    let images: string[] = [...(car?.images ?? [])];

    if (files?.length) {
      for (const file of Array.from(files)) {
        if (
          !file.type.startsWith("image/") ||
          file.size > 8 * 1024 * 1024
        ) {
          setError("Choose image files smaller than 8 MB each.");
          setBusy(false);
          return;
        }

        const path = `${user.id}/${crypto.randomUUID()}-${file.name.replace(
          /[^a-zA-Z0-9.-]/g,
          "_"
        )}`;

        const { error: uploadError } = await supabase.storage
          .from("car-images")
          .upload(path, file, { upsert: false });

        if (uploadError) {
          setError(uploadError.message);
          setBusy(false);
          return;
        }

        const { data } = supabase.storage
          .from("car-images")
          .getPublicUrl(path);

        images.push(data.publicUrl);
      }
    }

    const row = {
      seller_id: user.id,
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
      status: isAdmin ? "approved" : "pending",
    };

    const result = car
      ? await supabase
          .from("cars")
          .update({
            ...row,
            status: isAdmin ? "approved" : "pending",
          })
          .eq("id", car.id)
      : await supabase.from("cars").insert(row);

    if (result.error) {
      setError(result.error.message);
    } else {
      setMessage(
        car
          ? isAdmin
            ? "Listing updated and published."
            : "Listing updated and submitted for review."
          : isAdmin
            ? "Car added and published."
            : "Your car has been submitted for admin approval."
      );
    }

    setBusy(false);

    if (!result.error && !car) {
      (e.target as HTMLFormElement).reset();
      setFiles(null);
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
                ? "Publish car"
                : "Submit for approval"}
        </button>
      </div>
    </form>
  );
}
