import crypto from "crypto";
import { cookies } from "next/headers";
import { DEMO_ACCOUNTS } from "@/config/cloudwise";

const COOKIE_NAME = "cloudwise_session";

function getAuthSecret(): string {
  // Uses AUTH_SECRET from environment variables in production; deterministic dev fallback for local testing only
  return process.env.AUTH_SECRET || "cloudwise-local-dev-secret-change-in-prod";
}

export interface SessionUser {
  email: string;
  name: string;
  role: string;
  exp: number;
}

export function signSessionToken(user: Omit<SessionUser, "exp">): string {
  const payload: SessionUser = {
    ...user,
    exp: Date.now() + 1000 * 60 * 60 * 24 * 7, // 7 days
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = crypto
    .createHmac("sha256", getAuthSecret())
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token: string | undefined): SessionUser | null {
  if (!token || !token.includes(".")) return null;
  const [encoded, sig] = token.split(".");
  if (!encoded || !sig) return null;

  const expectedSig = crypto
    .createHmac("sha256", getAuthSecret())
    .update(encoded)
    .digest("base64url");

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as SessionUser;
    if (!parsed.exp || parsed.exp < Date.now()) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export function authenticateCredentials(
  email: string,
  password: string
): Omit<SessionUser, "exp"> | null {
  const normalized = email.trim().toLowerCase();
  const matched = DEMO_ACCOUNTS.find(
    (acc) => acc.email.toLowerCase() === normalized && acc.password === password
  );
  if (matched) {
    return {
      email: matched.email,
      name: matched.name,
      role: matched.role,
    };
  }
  // Also support optional env-configured evaluator credentials
  const envEmail = process.env.DEMO_USER_EMAIL?.trim().toLowerCase();
  const envPass = process.env.DEMO_USER_PASSWORD;
  if (envEmail && envPass && normalized === envEmail && password === envPass) {
    return {
      email: envEmail,
      name: "Evaluator",
      role: "Evaluator",
    };
  }
  return null;
}

export { COOKIE_NAME };
