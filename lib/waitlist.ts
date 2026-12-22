export type OperatingSystem =
  | "macOS"
  | "Windows"
  | "Linux"
  | "iOS"
  | "Android"
  | "Other";

export type WaitlistSubmission = {
  email: string;
  operatingSystem: OperatingSystem;
  message: string | null;
  consent: true;
};

export class WaitlistStorageError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "WaitlistStorageError";
  }
}

export class WaitlistConfigurationError extends WaitlistStorageError {
  constructor(message: string) {
    super(message);
    this.name = "WaitlistConfigurationError";
  }
}

export class WaitlistDuplicateError extends Error {
  constructor() {
    super("This email is already on the Aero waitlist.");
    this.name = "WaitlistDuplicateError";
  }
}

function getErrorCode(body: string): string | null {
  try {
    const parsed: unknown = JSON.parse(body);
    if (
      typeof parsed === "object"
      && parsed !== null
      && "code" in parsed
      && typeof parsed.code === "string"
    ) {
      return parsed.code;
    }
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error;
  }

  return null;
}

export async function insertWaitlistSubmission(
  submission: WaitlistSubmission,
): Promise<void> {
  const projectUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!projectUrl || !anonKey) {
    throw new WaitlistConfigurationError(
      "Waitlist submission is not configured. Set SUPABASE_URL and SUPABASE_ANON_KEY.",
    );
  }

  let endpoint: URL;
  try {
    endpoint = new URL("/rest/v1/waitlist", projectUrl);
  } catch {
    throw new WaitlistConfigurationError("The Supabase URL is invalid.");
  }
  const isLoopback = ["localhost", "127.0.0.1", "[::1]"].includes(endpoint.hostname);
  if (endpoint.protocol !== "https:" && !isLoopback) {
    throw new WaitlistConfigurationError("Supabase must use HTTPS.");
  }

  let response: Response;
  try {
    response = await fetch(endpoint, {
      method: "POST",
      headers: {
        apikey: anonKey,
        Authorization: `Bearer ${anonKey}`,
        "Content-Type": "application/json",
        Prefer: "return=minimal",
      },
      body: JSON.stringify({
        email: submission.email.trim().toLowerCase(),
        operating_system: submission.operatingSystem,
        message: submission.message?.trim() || null,
        consent: submission.consent,
      }),
    });
  } catch {
    throw new WaitlistStorageError("Unable to reach Supabase.");
  }

  if (response.ok) return;

  const errorCode = getErrorCode(await response.text());
  if (errorCode === "23505") throw new WaitlistDuplicateError();

  throw new WaitlistStorageError(
    `Supabase rejected the waitlist insert (HTTP ${response.status}).`,
  );
}
