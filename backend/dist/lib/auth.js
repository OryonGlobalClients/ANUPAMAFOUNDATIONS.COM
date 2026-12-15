import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
export const ADMIN_COOKIE_NAME = "anupama_admin_session";
export const MEMBER_COOKIE_NAME = "anupama_member_session";
function getJwtSecret() {
    const secret = process.env.JWT_SECRET ||
        "anupama-foundation-dev-secret-change-in-production-2026";
    return new TextEncoder().encode(secret);
}
export async function hashPassword(password) {
    return bcrypt.hash(password, 10);
}
export async function verifyPassword(password, hash) {
    return bcrypt.compare(password, hash);
}
export async function createAdminToken(payload) {
    return new SignJWT({ ...payload })
        .setProtectedHeader({ alg: "HS256" })
        .setIssuedAt()
        .setExpirationTime("7d")
        .sign(getJwtSecret());
}
export async function verifyAdminToken(token) {
    try {
        const { payload } = await jwtVerify(token, getJwtSecret());
        if (!payload.email || !payload.role)
            return null;
        return {
            id: String(payload.id || ""),
            email: String(payload.email),
            name: String(payload.name || "Admin"),
            role: payload.role,
        };
    }
    catch {
        return null;
    }
}
export async function createMemberToken(payload) {
    return new SignJWT({ ...payload })
        .setProtectedHeader({ alg: "HS256" })
        .setIssuedAt()
        .setExpirationTime("7d")
        .sign(getJwtSecret());
}
export async function verifyMemberToken(token) {
    try {
        const { payload } = await jwtVerify(token, getJwtSecret());
        if (!payload.email)
            return null;
        return {
            email: String(payload.email),
            name: String(payload.name || "Member"),
            memberId: payload.memberId ? String(payload.memberId) : undefined,
        };
    }
    catch {
        return null;
    }
}
export async function getAdminFromRequest(req) {
    const token = req.cookies?.[ADMIN_COOKIE_NAME];
    if (!token)
        return null;
    return verifyAdminToken(token);
}
export async function getMemberFromRequest(req) {
    const token = req.cookies?.[MEMBER_COOKIE_NAME];
    if (!token)
        return null;
    return verifyMemberToken(token);
}
export function requireAdmin(allowedRoles = ["super_admin", "editor", "viewer"]) {
    return async (req, res, next) => {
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
