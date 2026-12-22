"use client";

import { FormEvent, useRef, useState } from "react";

type FormStatus = "idle" | "submitting" | "success" | "error";

export default function WaitlistForm() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const [operatingSystem, setOperatingSystem] = useState("");
  const [status, setStatus] = useState<FormStatus>("idle");

  function openForm() {
    setStatus("idle");
    setOperatingSystem("");
    formRef.current?.reset();
    dialogRef.current?.showModal();
  }

  function closeForm() {
    dialogRef.current?.close();
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!formRef.current) return;

    setStatus("submitting");
    const formData = new FormData(formRef.current);
    const submission = {
      email: String(formData.get("email") ?? ""),
      operatingSystem: String(formData.get("operatingSystem") ?? ""),
      osVersion: String(formData.get("osVersion") ?? ""),
      name: String(formData.get("name") ?? ""),
      consent: formData.get("consent") === "on",
    };

    try {
      const response = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(submission),
      });
      if (!response.ok) {
        setStatus("error");
        return;
      }
      setStatus("success");
    } catch {
      setStatus("error");
    }
  }

  return (
    <>
      <button className="waitlist-trigger" type="button" onClick={openForm}>
        join the waitlist <span aria-hidden="true">↗</span>
      </button>
      <dialog
        className="waitlist-dialog"
        ref={dialogRef}
        onKeyDownCapture={(event) => {
          if (event.key === "Escape") {
            event.preventDefault();
            closeForm();
          }
        }}
        onCancel={(event) => {
          event.preventDefault();
          closeForm();
        }}
        onClose={() => {
          setStatus("idle");
          setOperatingSystem("");
        }}
        aria-labelledby="waitlist-title"
      >
        <button className="dialog-close" type="button" onClick={closeForm} aria-label="Close waitlist form">×</button>
        {status === "success" ? (
          <div className="waitlist-success" role="status">
            <span className="form-mark" aria-hidden="true">✓</span>
            <h2 id="waitlist-title">you’re on the list.</h2>
            <p>we’ll email you when the public beta is ready.</p>
            <button className="waitlist-submit" type="button" onClick={closeForm}>close</button>
          </div>
        ) : (
          <form className="waitlist-fields" ref={formRef} onSubmit={submit}>
            <span className="form-overline">AERO / PUBLIC BETA</span>
            <h2 id="waitlist-title">join the waitlist</h2>
            <label>
              <span>Email address</span>
              <input autoFocus autoComplete="email" name="email" type="email" maxLength={254} required />
            </label>
            <label>
              <span>Operating system</span>
              <select
                name="operatingSystem"
                required
                value={operatingSystem}
                onChange={(event) => setOperatingSystem(event.target.value)}
              >
                <option value="" disabled>Select your OS</option>
                <option value="macOS">macOS</option>
                <option value="Windows">Windows</option>
                <option value="Linux">Linux</option>
                <option value="Other">Other</option>
              </select>
            </label>
            {operatingSystem === "macOS" && (
              <label>
                <span>macOS version <em>optional</em></span>
                <input autoComplete="off" name="osVersion" type="text" maxLength={40} placeholder="e.g. 15.0" />
              </label>
            )}
            <label>
              <span>Name <em>optional</em></span>
              <input autoComplete="name" name="name" type="text" maxLength={100} />
            </label>
            <label className="consent-row">
              <input name="consent" type="checkbox" required />
              <span>I agree to receive Aero beta updates by email.</span>
            </label>
            {status === "error" && (
              <p className="form-error" role="alert">We couldn’t submit your request. Please try again.</p>
            )}
            <button className="waitlist-submit" type="submit" disabled={status === "submitting"}>
              {status === "submitting" ? "joining…" : "join the waitlist"}
            </button>
          </form>
        )}
      </dialog>
    </>
  );
}
