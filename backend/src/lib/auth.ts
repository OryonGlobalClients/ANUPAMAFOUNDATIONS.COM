import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import type { NextFunction, Request, Response } from "express";

export const ADMIN_COOKIE_NAME = "anupama_admin_session";
export const MEMBER_COOKIE_NAME = "anupama_member_session";

/**
 * Computes session cookie attributes compatible with both local HTTP dev
 * and cross-origin HTTPS deployments (Vercel frontend -> Render backend).
 */
export function getSessionCookieOptions(req: Request) {
  const forwardedProto = String(req.headers["x-forwarded-proto"] || "")
    .split(",")[0]
    .trim()
    .toLowerCase();
  const isHttps =
    req.secure ||
    forwardedProto === "https" ||
    process.env.NODE_ENV === "production";

  return {
    httpOnly: true,
    sameSite: (isHttps ? "none" : "lax") as "none" | "lax",
    secure: isHttps,
    path: "/",
  };
}

function getJwtSecret(): Uint8Array {
  const secret =
    process.env.JWT_SECRET ||
    "anupama-foundation-dev-secret-change-in-production-2026";
  return new TextEncoder().encode(secret);
}

export interface AdminSessionPayload {
  id: string;
  email: string;
  name: string;
  role: "super_admin" | "editor" | "viewer";
}

export interface MemberSessionPayload {
  email: string;
  name: string;
  memberId?: string;
}

export interface PasswordResetTokenPayload {
  email: string;
  accountType: "admin" | "member";
  purpose: "password_reset";
}

export interface AuthenticatedRequest extends Request {
  admin?: AdminSessionPayload;
  member?: MemberSessionPayload;
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function createAdminToken(payload: AdminSessionPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getJwtSecret());
}

export async function verifyAdminToken(token: string): Promise<AdminSessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecret());
    if (!payload.email || !payload.role) return null;
    return {
      id: String(payload.id || ""),
      email: String(payload.email),
      name: String(payload.name || "Admin"),
      role: payload.role as AdminSessionPayload["role"],
    };
  } catch {
    return null;
  }
}

export async function createMemberToken(payload: MemberSessionPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getJwtSecret());
}

export async function verifyMemberToken(token: string): Promise<MemberSessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecret());
    if (!payload.email) return null;
    return {
      email: String(payload.email),
      name: String(payload.name || "Member"),
      memberId: payload.memberId ? String(payload.memberId) : undefined,
    };
  } catch {
    return null;
  }
}

function extractBearerToken(req: Request): string | undefined {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) return undefined;
  const token = authHeader.slice(7).trim();
  return token || undefined;
}

export async function getAdminFromRequest(req: Request): Promise<AdminSessionPayload | null> {
  const token = req.cookies?.[ADMIN_COOKIE_NAME] || extractBearerToken(req);
  if (!token) return null;
  return verifyAdminToken(token);
}

export async function getMemberFromRequest(req: Request): Promise<MemberSessionPayload | null> {
  const token = req.cookies?.[MEMBER_COOKIE_NAME] || extractBearerToken(req);
  if (!token) return null;
  return verifyMemberToken(token);
}

export async function createPasswordResetToken(payload: {
  email: string;
  accountType: "admin" | "member";
}): Promise<string> {
  return new SignJWT({ ...payload, purpose: "password_reset" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("10m")
    .sign(getJwtSecret());
}

export async function verifyPasswordResetToken(
  token: string
): Promise<PasswordResetTokenPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecret());
    if (
      payload.purpose !== "password_reset" ||
      !payload.email ||
      (payload.accountType !== "admin" && payload.accountType !== "member")
    ) {
      return null;
    }
    return {
      email: String(payload.email),
      accountType: payload.accountType,
      purpose: "password_reset",
    };
  } catch {
    return null;
  }
}

export function requireAdmin(
  allowedRoles: AdminSessionPayload["role"][] = ["super_admin", "editor", "viewer"]
) {
  return async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const session = await getAdminFromRequest(req);
    if (!session) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }
    if (!allowedRoles.includes(session.role)) {
      res.status(403).json({ error: "Insufficient role permissions" });
      return;
    }
    req.admin = session;
    next();
  };
}
