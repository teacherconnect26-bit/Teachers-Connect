"use client";

import { FormEvent, useEffect, useState } from "react";
import { indianLocations } from "@/lib/locations";

type Registration = {
  name: string;
  email: string;
  phone: string;
  organization: string;
  state: string;
  city: string;
  otherCity: string;
  website: string;
};

const emptyRegistration: Registration = {
  name: "",
  email: "",
  phone: "",
  organization: "",
  state: "",
  city: "",
  otherCity: "",
  website: "",
};

export default function RegistrationPopup({ inline = false }: { inline?: boolean }) {
  const [open, setOpen] = useState(inline);
  const [form, setForm] = useState(emptyRegistration);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (inline) return;
    const timer = window.setTimeout(() => setOpen(true), 500);
    return () => window.clearTimeout(timer);
  }, [inline]);

  useEffect(() => {
    if (!open || inline) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open, inline]);

  function update(field: keyof Registration, value: string) {
    setForm((current) => ({
      ...current,
      [field]: value,
      ...(field === "state" ? { city: "", otherCity: "" } : {}),
    }));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const response = await fetch("/api/registrations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, city: form.city === "Other" ? form.otherCity : form.city }),
      });
      const result = await response.json() as { error?: string };
      if (!response.ok) throw new Error(result.error || "Registration failed.");
      setMessage("Thank you. Your registration has been submitted.");
      setForm(emptyRegistration);
    } catch (submissionError) {
      setError(submissionError instanceof Error ? submissionError.message : "Registration failed.");
    } finally {
      setBusy(false);
    }
  }

  if (!open) return null;
  const cities = form.state ? indianLocations[form.state] ?? [] : [];

  return (
    <div className={inline ? "registration-inline" : "registration-overlay"} role={inline ? undefined : "presentation"} onMouseDown={(event) => {
      if (event.target === event.currentTarget) setOpen(false);
    }}>
      <section className={inline ? "registration-modal registration-modal-inline" : "registration-modal"} role={inline ? undefined : "dialog"} aria-modal={inline ? undefined : "true"} aria-labelledby="registration-title">
        {!inline && <button className="registration-close" type="button" aria-label="Close registration form" onClick={() => setOpen(false)}>×</button>}
        <p className="eyebrow">Teachers Connect</p>
        <h2 id="registration-title">Register your interest</h2>
        <p>Share your details to receive updates about Teachers Connect programmes.</p>
        <form className="registration-form" onSubmit={submit}>
          <label>Name<input name="name" value={form.name} onChange={(event) => update("name", event.target.value)} autoComplete="name" maxLength={100} required /></label>
          <label>Email ID<input name="email" type="email" value={form.email} onChange={(event) => update("email", event.target.value)} autoComplete="email" maxLength={254} required /></label>
          <label>Phone number<input name="phone" type="tel" value={form.phone} onChange={(event) => update("phone", event.target.value)} autoComplete="tel" inputMode="tel" pattern="[0-9+() -]{7,20}" maxLength={20} required /></label>
          <label>Organization<input name="organization" value={form.organization} onChange={(event) => update("organization", event.target.value)} autoComplete="organization" maxLength={150} required /></label>
          <div className="registration-row">
            <label>State<select name="state" value={form.state} onChange={(event) => update("state", event.target.value)} required><option value="">Select state</option>{Object.keys(indianLocations).map((state) => <option key={state}>{state}</option>)}</select></label>
            <label>City<select name="city" value={form.city} onChange={(event) => update("city", event.target.value)} required disabled={!form.state}><option value="">Select city</option>{cities.map((city) => <option key={city}>{city}</option>)}<option value="Other">Other</option></select></label>
          </div>
          {form.city === "Other" && <label>Enter city<input name="otherCity" value={form.otherCity} onChange={(event) => update("otherCity", event.target.value)} maxLength={100} required /></label>}
          <div className="registration-honeypot" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" value={form.website} onChange={(event) => update("website", event.target.value)} /></label></div>
          {message && <p className="registration-message success" role="status">{message}</p>}
          {error && <p className="registration-message error" role="alert">{error}</p>}
          <button className="button button-gold" type="submit" disabled={busy}>{busy ? "Submitting…" : "Submit"}</button>
        </form>
      </section>
    </div>
  );
}
