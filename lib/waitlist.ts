import "server-only";

export type WaitlistSubmission = {
  email: string;
  operatingSystem: string;
  osVersion: string | null;
  name: string | null;
  consent: true;
  source: "website";
};

export class WaitlistStorageError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "WaitlistStorageError";
  }
}

export async function insertWaitlistSubmission(submission: WaitlistSubmission): Promise<void> {
  const projectUrl = process.env.SUPABASE_URL;
  const anonKey = process.env.SUPABASE_ANON_KEY;
  if (!projectUrl || !anonKey) {
    throw new WaitlistStorageError("Supabase waitlist storage is not configured.");
  }

  let endpoint: URL;
  try {
    endpoint = new URL("/rest/v1/waitlist", projectUrl);
  } catch {
    throw new WaitlistStorageError("The Supabase URL is invalid.");
  }
  const isLoopback = ["localhost", "127.0.0.1", "[::1]"].includes(endpoint.hostname);
  if (endpoint.protocol !== "https:" && !isLoopback) {
    throw new WaitlistStorageError("Supabase must use HTTPS.");
  }

  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      apikey: anonKey,
      Authorization: `Bearer ${anonKey}`,
      "Content-Type": "application/json",
      Prefer: "return=minimal",
    },
    body: JSON.stringify(submission),
    cache: "no-store",
  });

  if (response.ok) return;

  const responseText = await response.text();
  let errorCode = "";
  try {
    const parsed: unknown = JSON.parse(responseText);
    if (typeof parsed === "object" && parsed !== null && "code" in parsed && typeof parsed.code === "string") {
      errorCode = parsed.code;
    }
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error;
  }

  if (errorCode === "23505") return;
  throw new WaitlistStorageError(`Supabase rejected the waitlist insert (HTTP ${response.status}).`);
}
