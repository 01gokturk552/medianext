import { currentUser } from "@clerk/nextjs/server";

export type AdminAccess =
  | { ok: true; email: string }
  | {
      ok: false;
      status: 401 | 403 | 503;
      message: string;
    };

export async function getAdminAccess(): Promise<AdminAccess> {
  if (
    !process.env.CLERK_SECRET_KEY ||
    !process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY ||
    !process.env.ADMIN_EMAILS
  ) {
    return {
      ok: false,
      status: 503,
      message: "Admin authentication is not configured.",
    };
  }

  const user = await currentUser();
  if (!user) {
    return { ok: false, status: 401, message: "Sign in is required." };
  }

  const allowedEmails = new Set(
    process.env.ADMIN_EMAILS.split(",")
      .map((email) => email.trim().toLowerCase())
      .filter(Boolean),
  );
  const verifiedEmail = user.emailAddresses.find(
    (email) =>
      email.verification?.status === "verified" &&
      allowedEmails.has(email.emailAddress.toLowerCase()),
  );

  if (!verifiedEmail) {
    return { ok: false, status: 403, message: "Admin access is not allowed." };
  }

  return { ok: true, email: verifiedEmail.emailAddress };
}

export function jsonError(message: string, status: number) {
  return Response.json({ error: message }, { status });
}

export function isSameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  return origin !== null && origin === new URL(request.url).origin;
}
