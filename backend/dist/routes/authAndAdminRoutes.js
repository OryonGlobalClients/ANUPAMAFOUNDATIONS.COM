import crypto from "crypto";
import { Router } from "express";
import { ADMIN_COOKIE_NAME, MEMBER_COOKIE_NAME, createAdminToken, createMemberToken, createPasswordResetToken, getAdminFromRequest, getMemberFromRequest, getSessionCookieOptions, hashPassword, requireAdmin, verifyPassword, verifyPasswordResetToken, } from "../lib/auth.js";
import { isMongoConfigured } from "../lib/db.js";
import { consumeAllResetOtps, ensureMongoSeeded, findAccountForReset, getLocalAdminPasswordHash, getMemberPasswordHash, getSettings, listBlogs, listCampaigns, listContactEnquiries, listCsrInquiries, listDonations, listEventRegistrations, listEvents, listGallery, listMemberships, listNewsletter, listTransactions, listVolunteers, savePasswordResetOtp, updateAccountPassword, verifyPasswordResetOtp, } from "../lib/repository.js";
import { isSmtpConfigured, sendPasswordResetOtpEmail } from "../lib/mailer.js";
import { AdminUser } from "../models/index.js";
export const authAndAdminRouter = Router();
async function authenticateAdminCredentials(rawId, password) {
    const normalizedId = String(rawId).trim().toLowerCase();
    const expectedEmail = (process.env.ADMIN_SEED_EMAIL || "admin@anupamafoundation.org").toLowerCase();
    if (isMongoConfigured()) {
        await ensureMongoSeeded();
        const emailCandidates = normalizedId === "anupama" ? [normalizedId, expectedEmail] : [normalizedId];
        let user = await AdminUser.findOne({
            email: { $in: emailCandidates },
            active: true,
        }).lean();
        if (!user && normalizedId === "anupama") {
            user = await AdminUser.findOne({ active: true }).sort({ createdAt: 1 }).lean();
        }
        if (!user) {
            return { ok: false, accountExists: false };
        }
        const typedUser = user;
        const valid = await verifyPassword(String(password), typedUser.passwordHash);
        if (!valid) {
            return { ok: false, accountExists: true };
        }
        const sessionUser = {
            name: typedUser.name,
            email: typedUser.email,
            role: typedUser.role,
        };
        const token = await createAdminToken({ id: String(typedUser._id), ...sessionUser });
        return { ok: true, user: sessionUser, token };
    }
    const expectedPassword = process.env.ADMIN_SEED_PASSWORD || "anupama@2026";
    const storedHash = await getLocalAdminPasswordHash();
    const expectedHash = storedHash || (await hashPassword(expectedPassword));
    const idMatches = normalizedId === "anupama" || normalizedId === expectedEmail;
    if (!idMatches) {
        return { ok: false, accountExists: false };
    }
    const valid = await verifyPassword(String(password), expectedHash);
    if (!valid) {
        return { ok: false, accountExists: true };
    }
    const sessionUser = {
        name: "Ananya Mishra",
        email: expectedEmail,
        role: "super_admin",
    };
    const token = await createAdminToken({ id: "admin-1", ...sessionUser });
    return { ok: true, user: sessionUser, token };
}
async function authenticateMemberCredentials(rawEmail, memberIdOrPwd) {
    const normalized = String(rawEmail).trim().toLowerCase();
    const [memberships, donations, savedPasswordHash] = await Promise.all([
        listMemberships(),
        listDonations(),
        getMemberPasswordHash(normalized),
    ]);
    if (savedPasswordHash) {
        const validPassword = memberIdOrPwd
            ? await verifyPassword(String(memberIdOrPwd), savedPasswordHash)
            : false;
        if (!validPassword) {
            return {
                ok: false,
                status: 401,
                error: "Invalid password. Use Forgot Password below to reset your password.",
            };
        }
    }
    const matchedMember = memberships.find((m) => m.email.toLowerCase() === normalized &&
        (savedPasswordHash ||
            !memberIdOrPwd ||
            m.memberId.toLowerCase() === String(memberIdOrPwd).trim().toLowerCase()));
    const matchedDonation = donations.find((d) => d.email.toLowerCase() === normalized);
    if (!matchedMember && !matchedDonation) {
        return {
            ok: false,
            status: 404,
            error: "No member or donor record found for that email.",
        };
    }
    const name = matchedMember?.fullName || matchedDonation?.donorName || "Supporter";
    const user = {
        email: normalized,
        name,
        memberId: matchedMember?.memberId,
    };
    const token = await createMemberToken(user);
    return { ok: true, user, token };
}
authAndAdminRouter.post("/auth/admin/login", async (req, res) => {
    try {
        const { email, identifier, password } = req.body;
        const rawId = email || identifier;
        if (!rawId || !password) {
            res.status(400).json({ error: "User ID / Email and password are required." });
            return;
        }
        const result = await authenticateAdminCredentials(String(rawId), String(password));
        if (!result.ok) {
            res.status(401).json({ error: "Invalid admin credentials." });
            return;
        }
        res.cookie(ADMIN_COOKIE_NAME, result.token, {
            ...getSessionCookieOptions(req),
            maxAge: 60 * 60 * 24 * 7 * 1000,
        });
        res.json({ user: result.user, token: result.token });
    }
    catch {
        res.status(500).json({ error: "Login failed" });
    }
});
authAndAdminRouter.get("/auth/admin/me", async (req, res) => {
    const session = await getAdminFromRequest(req);
    if (!session) {
        res.json({ authenticated: false, user: null });
        return;
    }
    res.json({ authenticated: true, user: session });
});
authAndAdminRouter.post("/auth/admin/me", (req, res) => {
    res.clearCookie(ADMIN_COOKIE_NAME, getSessionCookieOptions(req));
    res.json({ success: true });
});
authAndAdminRouter.get("/auth/member", async (req, res) => {
    const session = await getMemberFromRequest(req);
    if (!session) {
        res.json({ authenticated: false, user: null, memberships: [], donations: [] });
        return;
    }
    const [memberships, donations] = await Promise.all([
        listMemberships(),
        listDonations(),
    ]);
    res.json({
        authenticated: true,
        user: session,
        memberships: memberships.filter((m) => m.email.toLowerCase() === session.email.toLowerCase()),
        donations: donations.filter((d) => d.email.toLowerCase() === session.email.toLowerCase()),
    });
});
authAndAdminRouter.post("/auth/member", async (req, res) => {
    const { email, memberId } = req.body;
    if (!email) {
        res.status(400).json({ error: "Email is required." });
        return;
    }
    const result = await authenticateMemberCredentials(String(email), String(memberId || ""));
    if (!result.ok) {
        res.status(result.status).json({ error: result.error });
        return;
    }
    res.cookie(MEMBER_COOKIE_NAME, result.token, {
        ...getSessionCookieOptions(req),
        maxAge: 60 * 60 * 24 * 7 * 1000,
    });
    res.json({ user: result.user, token: result.token });
});
authAndAdminRouter.post("/auth/portal/login", async (req, res) => {
    try {
        const rawId = String(req.body.email || req.body.identifier || "").trim();
        const secret = String(req.body.memberId ?? req.body.password ?? "").trim();
        if (!rawId) {
            res.status(400).json({ error: "User ID or registered email is required." });
            return;
        }
        const adminCheck = !secret.toUpperCase().startsWith("AF-MEM-")
            ? await authenticateAdminCredentials(rawId, secret)
            : ({ ok: false, accountExists: false });
        if (adminCheck.ok) {
            res.cookie(ADMIN_COOKIE_NAME, adminCheck.token, {
                ...getSessionCookieOptions(req),
                maxAge: 60 * 60 * 24 * 7 * 1000,
            });
            res.json({ accountType: "admin", user: adminCheck.user, token: adminCheck.token });
            return;
        }
        if (adminCheck.accountExists) {
            res.status(401).json({
                error: "Invalid admin password. Use Forgot Password below to reset your password.",
            });
            return;
        }
        const memberResult = await authenticateMemberCredentials(rawId, secret);
        if (!memberResult.ok) {
            res.status(memberResult.status).json({ error: memberResult.error });
            return;
        }
        res.cookie(MEMBER_COOKIE_NAME, memberResult.token, {
            ...getSessionCookieOptions(req),
            maxAge: 60 * 60 * 24 * 7 * 1000,
        });
        res.json({ accountType: "member", user: memberResult.user, token: memberResult.token });
    }
    catch {
        res.status(500).json({ error: "Sign-in failed." });
    }
});
function maskEmailAddress(email) {
    const [local, domain] = email.split("@");
    if (!local || !domain)
        return email;
    const visible = local.slice(0, 2);
    return `${visible}${"*".repeat(Math.max(2, local.length - 2))}@${domain}`;
}
authAndAdminRouter.post("/auth/forgot-password", async (req, res) => {
    try {
        const identifier = String(req.body.identifier || req.body.email || "").trim();
        if (!identifier) {
            res.status(400).json({ error: "Please enter your User ID or registered email." });
            return;
        }
        const account = await findAccountForReset(identifier);
        if (!account) {
            res.status(404).json({
                error: "No registered Admin, Member, or Donor account found for that email/ID.",
            });
            return;
        }
        if (!isSmtpConfigured()) {
            res.status(503).json({
                error: "Email service (SMTP) is not configured yet on the server. Add SMTP_HOST, SMTP_PORT, SMTP_USER, and SMTP_PASS in backend/.env to send password reset OTP emails.",
                code: "SMTP_NOT_CONFIGURED",
            });
            return;
        }
        const otp = String(crypto.randomInt(100000, 1000000));
        const otpHash = await hashPassword(otp);
        const expiresAt = new Date(Date.now() + 10 * 60 * 1000);
        await savePasswordResetOtp({
            email: account.email,
            accountType: account.accountType,
            otpHash,
            expiresAt,
        });
        await sendPasswordResetOtpEmail({
            to: account.email,
            name: account.name,
            otp,
            accountType: account.accountType,
        });
        res.json({
            sent: true,
            maskedEmail: maskEmailAddress(account.email),
            accountType: account.accountType,
            expiresInMinutes: 10,
        });
    }
    catch (err) {
        console.error("Forgot password error:", err);
        res.status(500).json({ error: "Failed to send password reset email. Check SMTP settings." });
    }
});
authAndAdminRouter.post("/auth/verify-reset-otp", async (req, res) => {
    try {
        const identifier = String(req.body.identifier || req.body.email || "").trim();
        const otp = String(req.body.otp || "").trim();
        if (!identifier || !/^\d{6}$/.test(otp)) {
            res.status(400).json({ error: "Please enter a valid 6-digit verification code." });
            return;
        }
        const account = await findAccountForReset(identifier);
        if (!account) {
            res.status(404).json({ error: "Account not found." });
            return;
        }
        const check = await verifyPasswordResetOtp({
            email: account.email,
            accountType: account.accountType,
            otp,
            consume: false,
        });
        if (!check.ok) {
            res.status(400).json({ error: check.error || "Invalid verification code." });
            return;
        }
        const resetToken = await createPasswordResetToken({
            email: account.email,
            accountType: account.accountType,
        });
        res.json({ verified: true, resetToken, accountType: account.accountType });
    }
    catch {
        res.status(500).json({ error: "OTP verification failed." });
    }
});
authAndAdminRouter.post("/auth/reset-password", async (req, res) => {
    try {
        const resetToken = String(req.body.resetToken || "").trim();
        const newPassword = String(req.body.newPassword || "");
        if (!resetToken) {
            res.status(400).json({ error: "Reset session expired. Please restart password reset." });
            return;
        }
        if (newPassword.length < 8) {
            res.status(400).json({ error: "New password must be at least 8 characters long." });
            return;
        }
        const payload = await verifyPasswordResetToken(resetToken);
        if (!payload) {
            res.status(401).json({
                error: "Reset session is invalid or expired. Please request a new OTP.",
            });
            return;
        }
        const passwordHash = await hashPassword(newPassword);
        const updated = await updateAccountPassword({
            email: payload.email,
            accountType: payload.accountType,
            passwordHash,
        });
        if (!updated) {
            res.status(404).json({ error: "Account could not be updated." });
            return;
        }
        await consumeAllResetOtps(payload.email, payload.accountType);
        res.json({
            success: true,
            accountType: payload.accountType,
            message: "Password updated successfully. You can now sign in with your new password.",
        });
    }
    catch {
        res.status(500).json({ error: "Failed to reset password." });
    }
});
authAndAdminRouter.post("/auth/member/change-password", async (req, res) => {
    try {
        const session = await getMemberFromRequest(req);
        if (!session) {
            res.status(401).json({ error: "Unauthorized" });
            return;
        }
        const newPassword = String(req.body.newPassword || "");
        if (newPassword.length < 8) {
            res.status(400).json({ error: "Password must be at least 8 characters long." });
            return;
        }
        const passwordHash = await hashPassword(newPassword);
        await updateAccountPassword({
            email: session.email,
            accountType: "member",
            passwordHash,
        });
        res.json({ success: true, message: "Portal password saved successfully." });
    }
    catch {
        res.status(500).json({ error: "Failed to update password." });
    }
});
authAndAdminRouter.delete("/auth/member", (req, res) => {
    res.clearCookie(MEMBER_COOKIE_NAME, getSessionCookieOptions(req));
    res.json({ success: true });
});
authAndAdminRouter.get("/admin/overview", requireAdmin(), async (req, res) => {
    const session = await getAdminFromRequest(req);
    const [events, registrations, blogs, campaigns, gallery, memberships, donations, volunteers, newsletter, enquiries, csrInquiries, transactions, settings,] = await Promise.all([
        listEvents(),
        listEventRegistrations(),
        listBlogs(true),
        listCampaigns(),
        listGallery(),
        listMemberships(),
        listDonations(),
        listVolunteers(),
        listNewsletter(),
        listContactEnquiries(),
        listCsrInquiries(),
        listTransactions(),
        getSettings(),
    ]);
    res.json({
        session,
        events,
        registrations,
        blogs,
        campaigns,
        gallery,
        memberships,
        donations,
        volunteers,
        newsletter,
        enquiries,
        csrInquiries,
        transactions,
        settings,
    });
});
