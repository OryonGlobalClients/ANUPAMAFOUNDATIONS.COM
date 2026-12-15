import { Router } from "express";
import { ADMIN_COOKIE_NAME, MEMBER_COOKIE_NAME, createAdminToken, createMemberToken, getAdminFromRequest, getMemberFromRequest, hashPassword, requireAdmin, verifyPassword, } from "../lib/auth.js";
import { isMongoConfigured } from "../lib/db.js";
import { ensureMongoSeeded, getSettings, listBlogs, listCampaigns, listContactEnquiries, listCsrInquiries, listDonations, listEventRegistrations, listEvents, listGallery, listMemberships, listNewsletter, listTransactions, listVolunteers, } from "../lib/repository.js";
import { AdminUser } from "../models/index.js";
export const authAndAdminRouter = Router();
authAndAdminRouter.post("/auth/admin/login", async (req, res) => {
    try {
        const { email, identifier, password } = req.body;
        const rawId = email || identifier;
        if (!rawId || !password) {
            res.status(400).json({ error: "User ID / Email and password are required." });
            return;
        }
        const normalizedId = String(rawId).trim().toLowerCase();
        const expectedEmail = (process.env.ADMIN_SEED_EMAIL || "admin@anupamafoundation.org").toLowerCase();
        if (isMongoConfigured()) {
            await ensureMongoSeeded();
            const emailCandidates = normalizedId === "anupama" ? [normalizedId, expectedEmail] : [normalizedId];
            const user = await AdminUser.findOne({
                email: { $in: emailCandidates },
                active: true,
            }).lean();
            if (!user) {
                res.status(401).json({ error: "Invalid admin credentials." });
                return;
            }
            const typedUser = user;
            const valid = await verifyPassword(String(password), typedUser.passwordHash);
            if (!valid) {
                res.status(401).json({ error: "Invalid admin credentials." });
                return;
            }
            const token = await createAdminToken({
                id: String(typedUser._id),
                email: typedUser.email,
                name: typedUser.name,
                role: typedUser.role,
            });
            res.cookie(ADMIN_COOKIE_NAME, token, {
                httpOnly: true,
                sameSite: "lax",
                path: "/",
                maxAge: 60 * 60 * 24 * 7 * 1000,
            });
            res.json({ user: { name: typedUser.name, email: typedUser.email, role: typedUser.role } });
            return;
        }
        const expectedPassword = process.env.ADMIN_SEED_PASSWORD || "anupama@2026";
        const expectedHash = await hashPassword(expectedPassword);
        const idMatches = normalizedId === "anupama" || normalizedId === expectedEmail;
        const valid = idMatches && (await verifyPassword(String(password), expectedHash));
        if (!valid) {
            res.status(401).json({ error: "Invalid admin credentials." });
            return;
        }
        const token = await createAdminToken({
            id: "admin-1",
            email: expectedEmail,
            name: "Ananya Mishra",
            role: "super_admin",
        });
        res.cookie(ADMIN_COOKIE_NAME, token, {
            httpOnly: true,
            sameSite: "lax",
            path: "/",
            maxAge: 60 * 60 * 24 * 7 * 1000,
        });
        res.json({ user: { name: "Ananya Mishra", email: expectedEmail, role: "super_admin" } });
    }
    catch {
        res.status(500).json({ error: "Login failed" });
    }
});
authAndAdminRouter.get("/auth/admin/me", async (req, res) => {
    const session = await getAdminFromRequest(req);
    if (!session) {
        res.status(401).json({ authenticated: false });
        return;
    }
    res.json({ authenticated: true, user: session });
});
authAndAdminRouter.post("/auth/admin/me", (_req, res) => {
    res.clearCookie(ADMIN_COOKIE_NAME, { path: "/" });
    res.json({ success: true });
});
authAndAdminRouter.get("/auth/member", async (req, res) => {
    const session = await getMemberFromRequest(req);
    if (!session) {
        res.status(401).json({ authenticated: false });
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
    const normalized = String(email).trim().toLowerCase();
    const [memberships, donations] = await Promise.all([
        listMemberships(),
        listDonations(),
    ]);
    const matchedMember = memberships.find((m) => m.email.toLowerCase() === normalized &&
        (!memberId || m.memberId.toLowerCase() === String(memberId).trim().toLowerCase()));
    const matchedDonation = donations.find((d) => d.email.toLowerCase() === normalized);
    if (!matchedMember && !matchedDonation) {
        res.status(404).json({ error: "No member or donor record found for that email." });
        return;
    }
    const name = matchedMember?.fullName || matchedDonation?.donorName || "Supporter";
    const token = await createMemberToken({
        email: normalized,
        name,
        memberId: matchedMember?.memberId,
    });
    res.cookie(MEMBER_COOKIE_NAME, token, {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 7 * 1000,
    });
    res.json({ user: { email: normalized, name, memberId: matchedMember?.memberId } });
});
authAndAdminRouter.delete("/auth/member", (_req, res) => {
    res.clearCookie(MEMBER_COOKIE_NAME, { path: "/" });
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
