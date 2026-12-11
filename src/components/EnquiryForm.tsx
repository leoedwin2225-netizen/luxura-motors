
"use client";

import { useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";

export default function EnquiryForm({
  carId,
  carTitle,
}: {
  carId: string;
  carTitle: string;
}) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState(
    `I am interested in ${carTitle}. Please contact me with more details.`
  );
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setSuccess(false);

    const supabase = createClient();

    const { error: submitError } = await supabase
      .from("enquiries")
      .insert({
        car_id: carId,
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        message: message.trim(),
      });

    setLoading(false);

    if (submitError) {
      setError(submitError.message);
      return;
    }

    setSuccess(true);
    setName("");
    setEmail("");
    setPhone("");
    setMessage(
      `I am interested in ${carTitle}. Please contact me with more details.`
    );
  }

  return (
    <section style={{ marginTop: 18 }}>
      <button
        type="button"
        className="btn"
        style={{ width: "100%", cursor: "pointer" }}
        onClick={() => {
          setOpen(!open);
          setSuccess(false);
          setError("");
        }}
      >
        {open ? "Close enquiry form" : "Enquire about this car"}
      </button>

      {open && (
        <form
          onSubmit={handleSubmit}
          className="panel"
          style={{ marginTop: 18, padding: 20 }}
        >
          <div className="eyebrow">PRIVATE VEHICLE ENQUIRY</div>

          <h3 style={{ marginTop: 8, marginBottom: 8 }}>
            Request more information
          </h3>

          <p className="muted" style={{ fontSize: 13, marginBottom: 18 }}>
            Complete the form and our team can follow up about this vehicle.
          </p>

          {success ? (
            <div
              role="status"
              style={{
                border: "1px solid #9b8150",
                padding: 16,
                color: "#e4c98f",
              }}
            >
              <strong>Enquiry submitted successfully.</strong>
              <p style={{ marginTop: 8, fontSize: 13 }}>
                Thank you for your interest. Your enquiry has been received.
              </p>
              <button
                type="button"
                className="btn secondary"
                style={{ marginTop: 14 }}
                onClick={() => setSuccess(false)}
              >
                Submit another enquiry
              </button>
            </div>
          ) : (
            <>
              <label className="muted" style={{ display: "block", fontSize: 13 }}>
                Full name
              </label>
              <input
                required
                maxLength={100}
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full name"
                style={fieldStyle}
              />

              <label className="muted" style={{ display: "block", fontSize: 13 }}>
                Email address
              </label>
              <input
                required
                type="email"
                maxLength={254}
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                style={fieldStyle}
              />

              <label className="muted" style={{ display: "block", fontSize: 13 }}>
                Phone number
              </label>
              <input
                required
                type="tel"
                maxLength={25}
                autoComplete="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91"
                style={fieldStyle}
              />

              <label className="muted" style={{ display: "block", fontSize: 13 }}>
                Message
              </label>
              <textarea
                required
                minLength={10}
                maxLength={2000}
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                style={{ ...fieldStyle, resize: "vertical" }}
              />

              {error && (
                <p role="alert" style={{ color: "#e08b80", fontSize: 13 }}>
                  Could not submit your enquiry: {error}
                </p>
              )}

              <button
                type="submit"
                className="btn"
                disabled={loading}
                style={{
                  width: "100%",
                  cursor: loading ? "wait" : "pointer",
                  opacity: loading ? 0.7 : 1,
                }}
              >
                {loading ? "Submitting..." : "Submit enquiry"}
              </button>

              <p className="muted" style={{ fontSize: 11, marginTop: 12 }}>
                Your contact details are only available to authorised
                LUXURA MOTORS administrators.
              </p>
            </>
          )}
        </form>
      )}
    </section>
  );
}

const fieldStyle = {
  display: "block",
  width: "100%",
  boxSizing: "border-box" as const,
  marginTop: 7,
  marginBottom: 16,
  padding: "12px 13px",
  background: "#111",
  color: "#f4f0e8",
  border: "1px solid #39342a",
  borderRadius: 3,
  font: "inherit",
  fontSize: 14,
};
