"use client";

import { FormEvent, useRef, useState } from "react";
import {
  insertWaitlistSubmission,
  WaitlistConfigurationError,
  WaitlistDuplicateError,
  type OperatingSystem,
} from "../lib/waitlist";

type FormStatus = "idle" | "submitting" | "success" | "duplicate" | "error";
type FieldName = "email" | "operatingSystem" | "message" | "consent";
type FieldErrors = Partial<Record<FieldName, string>>;

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const operatingSystemOptions: OperatingSystem[] = [
  "macOS",
  "Windows",
  "Linux",
  "iOS",
  "Android",
  "Other",
];
function isOperatingSystem(value: string): value is OperatingSystem {
  return operatingSystemOptions.some((candidate) => candidate === value);
}

export default function WaitlistForm() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const operatingSystemRef = useRef<HTMLSelectElement>(null);
  const consentRef = useRef<HTMLInputElement>(null);
  const isSubmitting = useRef(false);
  const [status, setStatus] = useState<FormStatus>("idle");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [feedback, setFeedback] = useState("");

  function resetFormState() {
    setStatus("idle");
    setFieldErrors({});
    setFeedback("");
  }

  function openForm() {
    if (isSubmitting.current) return;
    formRef.current?.reset();
    resetFormState();
    dialogRef.current?.showModal();
  }

  function closeForm() {
    if (isSubmitting.current) return;
    dialogRef.current?.close();
  }

  function clearFieldError(field: FieldName) {
    setFieldErrors((current) => ({ ...current, [field]: undefined }));
    if (!isSubmitting.current) {
      setStatus("idle");
      setFeedback("");
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!formRef.current || isSubmitting.current) return;

    const formData = new FormData(formRef.current);
    const email = String(formData.get("email") ?? "").trim().toLowerCase();
    const operatingSystem = String(formData.get("operatingSystem") ?? "");
    const message = String(formData.get("message") ?? "").trim();
    const consent = formData.get("consent") === "on";
    const errors: FieldErrors = {};

    if (!email || email.length > 254 || !emailPattern.test(email)) {
      errors.email = "Enter a valid email address.";
    }
    if (!isOperatingSystem(operatingSystem)) {
      errors.operatingSystem = "Choose your operating system.";
    }
    if (message.length > 1000) {
      errors.message = "Keep your message under 1,000 characters.";
    }
    if (!consent) {
      errors.consent = "Please agree to receive Aero beta updates.";
    }

    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      setStatus("idle");
      setFeedback("");
      if (errors.email) emailRef.current?.focus();
      else if (errors.operatingSystem) operatingSystemRef.current?.focus();
      else if (errors.consent) consentRef.current?.focus();
      return;
    }
    if (!isOperatingSystem(operatingSystem)) return;

    isSubmitting.current = true;
    setStatus("submitting");
    setFeedback("");
    try {
      await insertWaitlistSubmission({
        email,
        operatingSystem,
        message: message || null,
        consent: true,
      });
      formRef.current?.reset();
      setStatus("success");
    } catch (error) {
      if (error instanceof WaitlistDuplicateError) {
        setStatus("duplicate");
        setFeedback("That email is already on the list.");
      } else {
        if (!(error instanceof WaitlistConfigurationError)) {
          console.error("Waitlist submission failed.", error);
        }
        setStatus("error");
        setFeedback("We couldn’t confirm your submission. Please try again.");
      }
    } finally {
      isSubmitting.current = false;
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
        onClose={resetFormState}
        aria-labelledby="waitlist-title"
      >
        <button
          className="dialog-close"
          type="button"
          onClick={closeForm}
          disabled={status === "submitting"}
          aria-label="Close waitlist form"
        >
          ×
        </button>
        {status === "success" ? (
          <div className="waitlist-success" role="status" aria-live="polite" aria-atomic="true">
            <span className="form-mark" aria-hidden="true">✓</span>
            <h2 id="waitlist-title">You’re on the list.</h2>
            <p>We’ll email you when Aero beta opens.</p>
            <button className="waitlist-submit" type="button" onClick={closeForm}>close</button>
          </div>
        ) : (
          <form
            className="waitlist-fields"
            ref={formRef}
            onSubmit={submit}
            noValidate
            aria-busy={status === "submitting"}
          >
            <span className="form-overline">AERO / CLOSED BETA</span>
            <h2 id="waitlist-title">join the waitlist</h2>
            <label>
              <span>Email address</span>
              <input
                ref={emailRef}
                autoFocus
                autoComplete="email"
                name="email"
                type="email"
                maxLength={254}
                required
                aria-invalid={Boolean(fieldErrors.email)}
                aria-describedby={fieldErrors.email ? "email-error" : undefined}
                onChange={() => clearFieldError("email")}
              />
              {fieldErrors.email && <span className="field-error" id="email-error" role="alert">{fieldErrors.email}</span>}
            </label>
            <label>
              <span>Operating system</span>
              <select
                ref={operatingSystemRef}
                name="operatingSystem"
                required
                defaultValue=""
                aria-invalid={Boolean(fieldErrors.operatingSystem)}
                aria-describedby={fieldErrors.operatingSystem ? "operating-system-error" : undefined}
                onChange={() => clearFieldError("operatingSystem")}
              >
                <option value="" disabled>Select your OS</option>
                {operatingSystemOptions.map((operatingSystem) => (
                  <option value={operatingSystem} key={operatingSystem}>{operatingSystem}</option>
                ))}
              </select>
              {fieldErrors.operatingSystem && (
                <span className="field-error" id="operating-system-error" role="alert">
                  {fieldErrors.operatingSystem}
                </span>
              )}
            </label>
            <label>
              <span>Message <em>optional</em></span>
              <textarea
                name="message"
                maxLength={1000}
                rows={3}
                aria-invalid={Boolean(fieldErrors.message)}
                aria-describedby={fieldErrors.message ? "message-error" : undefined}
                onChange={() => clearFieldError("message")}
              />
              {fieldErrors.message && (
                <span className="field-error" id="message-error" role="alert">{fieldErrors.message}</span>
              )}
            </label>
            <div className="consent-field">
              <label className="consent-row">
                <input
                  ref={consentRef}
                  name="consent"
                  type="checkbox"
                  required
                  aria-invalid={Boolean(fieldErrors.consent)}
                  aria-describedby={fieldErrors.consent ? "consent-error" : undefined}
                  onChange={() => clearFieldError("consent")}
                />
                <span>I agree to receive Aero beta updates by email.</span>
              </label>
              {fieldErrors.consent && (
                <span className="field-error" id="consent-error" role="alert">{fieldErrors.consent}</span>
              )}
            </div>
            {feedback && (
              <p
                className={status === "duplicate" ? "form-feedback" : "form-error"}
                role={status === "duplicate" ? "status" : "alert"}
                aria-live={status === "duplicate" ? "polite" : "assertive"}
              >
                {feedback}
              </p>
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
