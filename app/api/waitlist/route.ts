import { NextResponse } from "next/server";
import {
  insertWaitlistSubmission,
  WaitlistDuplicateError,
  WaitlistStorageError,
  type OperatingSystem,
} from "../../../lib/waitlist";

const allowedOperatingSystems = ["macOS", "Windows", "Linux", "iOS", "Android", "Other"] as const;
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function isOperatingSystem(value: string): value is OperatingSystem {
  return allowedOperatingSystems.some((candidate) => candidate === value);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (origin) {
    try {
      const requestUrl = new URL(request.url);
      const forwardedHost = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim();
      const host = forwardedHost || request.headers.get("host") || requestUrl.host;
      const forwardedProtocol = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
      const protocol = forwardedProtocol || requestUrl.protocol.slice(0, -1);
      const expectedOrigin = `${protocol}://${host}`;
      if (new URL(origin).origin !== expectedOrigin) {
        return NextResponse.json({ error: "Request origin is not allowed." }, { status: 403 });
      }
    } catch {
      return NextResponse.json({ error: "Request origin is invalid." }, { status: 403 });
    }
  }

  const contentType = request.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
  if (contentType !== "application/json") {
    return NextResponse.json({ error: "Expected a JSON request." }, { status: 415 });
  }

  const contentLengthHeader = request.headers.get("content-length");
  if (contentLengthHeader !== null) {
    const contentLength = Number(contentLengthHeader);
    if (!Number.isFinite(contentLength) || contentLength < 0) {
      return NextResponse.json({ error: "Content length is invalid." }, { status: 400 });
    }
    if (contentLength > 8192) {
      return NextResponse.json({ error: "Request is too large." }, { status: 413 });
    }
  }

  let input: unknown;
  try {
    input = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }
  if (!isRecord(input)) {
    return NextResponse.json({ error: "Request body must be an object." }, { status: 400 });
  }

  const email = typeof input.email === "string" ? input.email.trim().toLowerCase() : "";
  const operatingSystem = typeof input.operatingSystem === "string" ? input.operatingSystem : "";
  if (input.message !== undefined && input.message !== null && typeof input.message !== "string") {
    return NextResponse.json({ error: "Message must be a string." }, { status: 400 });
  }
  const message = typeof input.message === "string" ? input.message.trim() : "";
  if (!email || email.length > 254 || !emailPattern.test(email)) {
    return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  }
  if (!isOperatingSystem(operatingSystem)) {
    return NextResponse.json({ error: "Choose a supported operating system." }, { status: 400 });
  }
  if (input.consent !== true) {
    return NextResponse.json({ error: "Consent is required to join the waitlist." }, { status: 400 });
  }
  if (message.length > 1000) {
    return NextResponse.json({ error: "Message must be under 1,000 characters." }, { status: 400 });
  }

  try {
    await insertWaitlistSubmission({
      email,
      operatingSystem,
      message: message || null,
      consent: true,
    });
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (error) {
    if (error instanceof WaitlistDuplicateError) {
      return NextResponse.json({ error: "That email is already on the list." }, { status: 409 });
    }
    console.error("Waitlist submission failed.", error);
    const message = error instanceof WaitlistStorageError
      ? "The waitlist is temporarily unavailable."
      : "The waitlist request could not be completed.";
    return NextResponse.json({ error: message }, { status: 503 });
  }
}
