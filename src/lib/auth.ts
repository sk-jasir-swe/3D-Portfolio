import crypto from "crypto";
import { cookies } from "next/headers";
import { getAdminAuthRecord } from "@/lib/store";

export const ADMIN_COOKIE_NAME = "skj_studio_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days
const SCRYPT_KEYLEN = 64;

function scryptAsync(password: string, salt: string): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    crypto.scrypt(password, salt, SCRYPT_KEYLEN, (err, derivedKey) => {
      if (err) reject(err);
      else resolve(derivedKey);
    });
  });
}

export async function hashPassword(password: string): Promise<string> {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = await scryptAsync(password, salt);
  return `scrypt:${salt}:${derived.toString("hex")}`;
}

export async function verifyPasswordHash(
  password: string,
  storedHash: string
): Promise<boolean> {
  const parts = storedHash.split(":");
  if (parts.length !== 3 || parts[0] !== "scrypt") {
    return false;
  }
  const [, salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;
  const expectedBuf = Buffer.from(expectedHex, "hex");
  const derivedBuf = await scryptAsync(password, salt);
  if (derivedBuf.length !== expectedBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(derivedBuf, expectedBuf);
}

const IS_PRODUCTION = process.env.NODE_ENV === "production";

export function getAdminConfig() {
  const email = process.env.ADMIN_EMAIL?.trim() || (IS_PRODUCTION ? "" : "admin@skjasir.dev");
  const password = process.env.ADMIN_PASSWORD?.trim() || (IS_PRODUCTION ? "" : "jasir-studio-admin");
  const secret =
    process.env.ADMIN_SESSION_SECRET?.trim() ||
    (IS_PRODUCTION ? "" : "sk-jasir-obsidian-atelier-dev-secret-change-in-prod");
  const isDefaultCredentials =
    !IS_PRODUCTION &&
    (!process.env.ADMIN_PASSWORD || process.env.ADMIN_PASSWORD.trim() === "");

  return { email, password, secret, isDefaultCredentials };
}

function safeEqual(a: string, b: string): boolean {
  const aBuf = Buffer.from(a);
  const bBuf = Buffer.from(b);
  if (aBuf.length !== bBuf.length) {
    // Burn constant-time work against a dummy copy to avoid leaking length trivially
    crypto.timingSafeEqual(aBuf, Buffer.alloc(aBuf.length));
    return false;
  }
  return crypto.timingSafeEqual(aBuf, bBuf);
}

export async function verifyAdminPassword(password: string): Promise<{
  valid: boolean;
  passwordVersion: number;
}> {
  const cfg = getAdminConfig();
  const stored = await getAdminAuthRecord();
  if (stored?.passwordHash) {
    const valid = await verifyPasswordHash(password, stored.passwordHash);
    return { valid, passwordVersion: stored.passwordVersion };
  }
  if (!cfg.password) {
    return { valid: false, passwordVersion: 0 };
  }
  return { valid: safeEqual(password, cfg.password), passwordVersion: 0 };
}

export async function verifyAdminCredentials(
  email: string,
  password: string
): Promise<{ valid: boolean; passwordVersion: number }> {
  const cfg = getAdminConfig();
  if (!cfg.email) {
    return { valid: false, passwordVersion: 0 };
  }
  const emailOk = safeEqual(email.trim().toLowerCase(), cfg.email.toLowerCase());
  const passResult = await verifyAdminPassword(password);
  return {
    valid: emailOk && passResult.valid,
    passwordVersion: passResult.passwordVersion,
  };
}

export function createSessionToken(email: string, passwordVersion = 0): string {
  const cfg = getAdminConfig();
  if (!cfg.secret) {
    throw new Error("ADMIN_SESSION_SECRET environment variable is required in production.");
  }
  const payload = Buffer.from(
    JSON.stringify({
      email,
      pv: passwordVersion,
      exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
    })
  ).toString("base64url");

  const sig = crypto
    .createHmac("sha256", cfg.secret)
    .update(payload)
    .digest("base64url");

  return `${payload}.${sig}`;
}

export function verifySessionToken(
  token: string | undefined
): { valid: boolean; email?: string; pv?: number } {
  if (!token) return { valid: false };
  const parts = token.split(".");
  if (parts.length !== 2) return { valid: false };
  const [payload, sig] = parts;

  const cfg = getAdminConfig();
  if (!cfg.secret) {
    return { valid: false };
  }
  const expectedSig = crypto
    .createHmac("sha256", cfg.secret)
    .update(payload)
    .digest("base64url");

  if (!safeEqual(sig, expectedSig)) {
    return { valid: false };
  }

  try {
    const decoded = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf-8")
    ) as { email?: string; pv?: number; exp?: number };
    if (!decoded.exp || decoded.exp < Math.floor(Date.now() / 1000)) {
      return { valid: false };
    }
    return {
      valid: true,
      email: decoded.email,
      pv: typeof decoded.pv === "number" ? decoded.pv : 0,
    };
  } catch {
    return { valid: false };
  }
}

export async function isAdminAuthenticated(): Promise<{
  authenticated: boolean;
  email?: string;
}> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  const result = verifySessionToken(token);
  if (!result.valid) {
    return { authenticated: false };
  }

  const stored = await getAdminAuthRecord();
  if (stored && stored.passwordVersion > 0 && result.pv !== stored.passwordVersion) {
    return { authenticated: false };
  }

  return { authenticated: true, email: result.email };
}

export async function setAdminSessionCookie(
  email: string,
  passwordVersion = 0
): Promise<void> {
  const token = createSessionToken(email, passwordVersion);
  const cookieStore = await cookies();
  cookieStore.set(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export async function clearAdminSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(ADMIN_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}
