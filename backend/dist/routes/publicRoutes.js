import { Router } from "express";
import multer from "multer";
import { createBlog, createCampaign, createContactEnquiry, createCsrInquiry, createEvent, createEventRegistration, createGalleryItem, createMembership, createVolunteer, deleteBlog, deleteCampaign, deleteEvent, deleteGalleryItem, deleteNewsletter, getBlogBySlug, getEventBySlug, getSettings, listBlogs, listCampaigns, listContactEnquiries, listCsrInquiries, listDonations, listEventRegistrations, listEvents, listGallery, listMemberships, listNewsletter, listVolunteers, slugify, subscribeNewsletter, updateBlog, updateCampaign, updateContactEnquiryStatus, updateCsrInquiryStatus, updateEvent, updateMembership, updateSettings, updateVolunteerStatus, } from "../lib/repository.js";
import { getAdminFromRequest, getMemberFromRequest, requireAdmin, } from "../lib/auth.js";
import { uploadMediaBuffer } from "../lib/cloudinary.js";
const upload = multer({ storage: multer.memoryStorage() });
export const publicAndCrudRouter = Router();
/* ---------------- EVENTS ---------------- */
publicAndCrudRouter.get("/events", async (req, res) => {
    try {
        const status = String(req.query.status || "");
        const location = String(req.query.location || "");
        const search = String(req.query.search || "").toLowerCase().trim();
        const date = String(req.query.date || "");
        let events = await listEvents();
        if (status === "upcoming" || status === "past") {
            events = events.filter((e) => e.status === status);
        }
        if (location && location !== "All Locations") {
            events = events.filter((e) => e.cityFilter.toLowerCase() === location.toLowerCase() ||
                e.location.toLowerCase().includes(location.toLowerCase()));
        }
        if (date) {
            events = events.filter((e) => e.date === date);
        }
        if (search) {
            events = events.filter((e) => e.title.toLowerCase().includes(search) ||
                e.description.toLowerCase().includes(search) ||
                e.location.toLowerCase().includes(search));
        }
        res.json({ events });
    }
    catch {
        res.status(500).json({ error: "Failed to load events" });
    }
});
publicAndCrudRouter.get("/events/registrations", requireAdmin(), async (_req, res) => {
    const registrations = await listEventRegistrations();
    res.json({ registrations });
});
publicAndCrudRouter.get("/events/:slug", async (req, res) => {
    const event = await getEventBySlug(req.params.slug);
    if (!event) {
        res.status(404).json({ error: "Event not found" });
        return;
    }
    res.json({ event });
});
publicAndCrudRouter.post("/events", requireAdmin(["super_admin", "editor"]), async (req, res) => {
    try {
        const body = req.body;
        if (!body.title || !body.date || !body.location) {
            res.status(400).json({ error: "Title, date, and location are required" });
            return;
        }
        const parsedDate = new Date(body.date);
        const displayDate = body.displayDate ||
            (isNaN(parsedDate.getTime())
                ? body.date
                : parsedDate.toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                }));
        const created = await createEvent({
            title: String(body.title).trim(),
            slug: body.slug
                ? slugify(body.slug)
                : `${slugify(body.title)}-${Date.now().toString().slice(-4)}`,
            description: String(body.description || "Community outreach event by Anupama Foundation."),
            fullDetails: String(body.fullDetails || body.description || ""),
            date: String(body.date),
            displayDate,
            time: String(body.time || "9:00 AM – 4:00 PM"),
            location: String(body.location).trim(),
            cityFilter: body.cityFilter || "Bhubaneswar",
            image: String(body.image || "/images/event-health-camp.jpg"),
            galleryImages: Array.isArray(body.galleryImages) ? body.galleryImages : [],
            status: body.status === "past" ? "past" : "upcoming",
            featured: Boolean(body.featured),
            impactStats: String(body.impactStats || ""),
            capacity: Number(body.capacity || 200),
            registeredCount: Number(body.registeredCount || 0),
        });
        res.status(201).json({ event: created });
    }
    catch {
        res.status(500).json({ error: "Failed to create event" });
    }
});
publicAndCrudRouter.patch("/events", requireAdmin(["super_admin", "editor"]), async (req, res) => {
    const { id, ...patch } = req.body;
    if (!id) {
        res.status(400).json({ error: "Event id is required" });
        return;
    }
    const updated = await updateEvent(id, patch);
    if (!updated) {
        res.status(404).json({ error: "Event not found" });
        return;
    }
    res.json({ event: updated });
});
publicAndCrudRouter.delete("/events", requireAdmin(["super_admin", "editor"]), async (req, res) => {
    const id = String(req.query.id || "");
    if (!id) {
        res.status(400).json({ error: "Event id is required" });
        return;
    }
    const ok = await deleteEvent(id);
    if (!ok) {
        res.status(404).json({ error: "Event not found" });
        return;
    }
    res.json({ success: true });
});
publicAndCrudRouter.post("/events/register", async (req, res) => {
    try {
        const { eventId, eventTitle, role, fullName, email, phone, city, notes } = req.body;
        if (!eventId || !eventTitle || !fullName || !email || !phone) {
            res.status(400).json({ error: "Please fill in all required registration fields." });
            return;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email))) {
            res.status(400).json({ error: "Please enter a valid email address." });
            return;
        }
        if (String(phone).replace(/\D/g, "").length < 10) {
            res.status(400).json({ error: "Please enter a valid 10-digit mobile number." });
            return;
        }
        const registration = await createEventRegistration({
            eventId: String(eventId),
            eventTitle: String(eventTitle),
            role: role === "volunteer" ? "volunteer" : "participant",
            fullName: String(fullName).trim(),
            email: String(email).trim().toLowerCase(),
            phone: String(phone).trim(),
            city: String(city || "").trim(),
            notes: String(notes || "").trim(),
        });
        res.status(201).json({ registration });
    }
    catch {
        res.status(500).json({ error: "Registration failed" });
    }
});
/* ---------------- BLOGS ---------------- */
publicAndCrudRouter.get("/blogs", async (req, res) => {
    try {
        const includeDrafts = req.query.includeDrafts === "true";
        if (includeDrafts) {
            const admin = await getAdminFromRequest(req);
            if (!admin) {
                res.status(401).json({ error: "Unauthorized" });
                return;
            }
        }
        const category = String(req.query.category || "");
        const tag = String(req.query.tag || "");
        const search = String(req.query.search || "").toLowerCase().trim();
        let blogs = await listBlogs(includeDrafts);
        if (category && category !== "All") {
            blogs = blogs.filter((b) => b.category.toLowerCase() === category.toLowerCase());
        }
        if (tag) {
            blogs = blogs.filter((b) => b.tags.some((t) => t.toLowerCase() === tag.toLowerCase()));
        }
        if (search) {
            blogs = blogs.filter((b) => b.title.toLowerCase().includes(search) ||
                b.excerpt.toLowerCase().includes(search) ||
                b.author.toLowerCase().includes(search));
        }
        res.json({ blogs });
    }
    catch {
        res.status(500).json({ error: "Failed to load articles" });
    }
});
publicAndCrudRouter.get("/blogs/:slug", async (req, res) => {
    const blog = await getBlogBySlug(req.params.slug);
    if (!blog) {
        res.status(404).json({ error: "Article not found" });
        return;
    }
    res.json({ blog });
});
publicAndCrudRouter.post("/blogs", requireAdmin(["super_admin", "editor"]), async (req, res) => {
    try {
        const body = req.body;
        if (!body.title || !body.excerpt || !body.content || !body.category) {
            res.status(400).json({ error: "Title, category, excerpt, and content are required" });
            return;
        }
        const created = await createBlog({
            title: String(body.title).trim(),
            slug: body.slug
                ? slugify(body.slug)
                : `${slugify(body.title)}-${Date.now().toString().slice(-4)}`,
            excerpt: String(body.excerpt).trim(),
            content: String(body.content).trim(),
            category: body.category,
            tags: Array.isArray(body.tags)
                ? body.tags
                : String(body.tags || "")
                    .split(",")
                    .map((t) => t.trim())
                    .filter(Boolean),
            author: String(body.author || "Priya Nair"),
            authorRole: String(body.authorRole || "Program Editorial Team"),
            publishedAt: body.publishedAt ||
                new Date().toLocaleDateString("en-US", {
                    month: "short",
                    day: "2-digit",
                    year: "numeric",
                }),
            image: String(body.image || "/images/blog-digital-classroom.jpg"),
            featured: Boolean(body.featured),
            status: body.status === "draft" ? "draft" : "published",
            readTime: String(body.readTime || "4 min read"),
        });
        res.status(201).json({ blog: created });
    }
    catch {
        res.status(500).json({ error: "Failed to create article" });
    }
});
publicAndCrudRouter.patch("/blogs", requireAdmin(["super_admin", "editor"]), async (req, res) => {
    const { id, ...patch } = req.body;
    if (!id) {
        res.status(400).json({ error: "Article id is required" });
        return;
    }
    const updated = await updateBlog(id, patch);
    if (!updated) {
        res.status(404).json({ error: "Article not found" });
        return;
    }
    res.json({ blog: updated });
});
publicAndCrudRouter.delete("/blogs", requireAdmin(["super_admin", "editor"]), async (req, res) => {
    const id = String(req.query.id || "");
    if (!id) {
        res.status(400).json({ error: "Article id is required" });
        return;
    }
    const ok = await deleteBlog(id);
    if (!ok) {
        res.status(404).json({ error: "Article not found" });
        return;
    }
    res.json({ success: true });
});
/* ---------------- CAMPAIGNS ---------------- */
publicAndCrudRouter.get("/campaigns", async (req, res) => {
    const cause = String(req.query.cause || "");
    const search = String(req.query.search || "").toLowerCase().trim();
    let campaigns = await listCampaigns();
    if (cause && cause !== "All Causes") {
        campaigns = campaigns.filter((c) => c.cause.toLowerCase() === cause.toLowerCase());
    }
    if (search) {
        campaigns = campaigns.filter((c) => c.title.toLowerCase().includes(search) ||
            c.shortDescription.toLowerCase().includes(search));
    }
    res.json({ campaigns });
});
publicAndCrudRouter.post("/campaigns", requireAdmin(["super_admin", "editor"]), async (req, res) => {
    const body = req.body;
    if (!body.title || !body.cause || !body.targetAmount) {
        res.status(400).json({ error: "Title, cause, and target amount are required" });
        return;
    }
    const created = await createCampaign({
        title: String(body.title).trim(),
        slug: body.slug
            ? slugify(body.slug)
            : `${slugify(body.title)}-${Date.now().toString().slice(-4)}`,
        cause: body.cause,
        shortDescription: String(body.shortDescription || ""),
        fullDescription: String(body.fullDescription || body.shortDescription || ""),
        targetAmount: Number(body.targetAmount),
        raisedAmount: Number(body.raisedAmount || 0),
        image: String(body.image || "/images/hero-classroom.jpg"),
        featured: Boolean(body.featured),
        status: body.status || "active",
        location: String(body.location || "Odisha"),
        beneficiariesCount: String(body.beneficiariesCount || "500+ Beneficiaries"),
    });
    res.status(201).json({ campaign: created });
});
publicAndCrudRouter.patch("/campaigns", requireAdmin(["super_admin", "editor"]), async (req, res) => {
    const { id, ...patch } = req.body;
    if (!id) {
        res.status(400).json({ error: "Campaign id required" });
        return;
    }
    const updated = await updateCampaign(id, patch);
    if (!updated) {
        res.status(404).json({ error: "Not found" });
        return;
    }
    res.json({ campaign: updated });
});
publicAndCrudRouter.delete("/campaigns", requireAdmin(["super_admin", "editor"]), async (req, res) => {
    const id = String(req.query.id || "");
    if (!id) {
        res.status(400).json({ error: "Campaign id required" });
        return;
    }
    const ok = await deleteCampaign(id);
    if (!ok) {
        res.status(404).json({ error: "Not found" });
        return;
    }
    res.json({ success: true });
});
/* ---------------- GALLERY ---------------- */
publicAndCrudRouter.get("/gallery", async (req, res) => {
    const type = String(req.query.type || "");
    const category = String(req.query.category || "");
    let items = await listGallery();
    if (type === "photo" || type === "video") {
        items = items.filter((g) => g.type === type);
    }
    if (category && category !== "All") {
        items = items.filter((g) => g.category.toLowerCase() === category.toLowerCase());
    }
    res.json({ items });
});
publicAndCrudRouter.post("/gallery", requireAdmin(["super_admin", "editor"]), async (req, res) => {
    const body = req.body;
    if (!body.title || !body.mediaUrl) {
        res.status(400).json({ error: "Title and media URL are required" });
        return;
    }
    const created = await createGalleryItem({
        title: String(body.title).trim(),
        type: body.type === "video" ? "video" : "photo",
        category: body.category || "Education",
        album: String(body.album || "General Impact"),
        location: String(body.location || "Odisha"),
        dateLabel: String(body.dateLabel || "Dec 2026"),
        mediaUrl: String(body.mediaUrl),
        thumbnailUrl: String(body.thumbnailUrl || body.mediaUrl),
        duration: String(body.duration || ""),
        description: String(body.description || ""),
        featured: Boolean(body.featured),
    });
    res.status(201).json({ item: created });
});
publicAndCrudRouter.delete("/gallery", requireAdmin(["super_admin", "editor"]), async (req, res) => {
    const id = String(req.query.id || "");
    if (!id) {
        res.status(400).json({ error: "Gallery id required" });
        return;
    }
    const ok = await deleteGalleryItem(id);
    if (!ok) {
        res.status(404).json({ error: "Not found" });
        return;
    }
    res.json({ success: true });
});
/* ---------------- MEMBERSHIPS & DONATIONS ---------------- */
publicAndCrudRouter.get("/memberships", async (req, res) => {
    const admin = await getAdminFromRequest(req);
    const member = await getMemberFromRequest(req);
    if (admin) {
        const memberships = await listMemberships();
        res.json({ memberships });
        return;
    }
    if (member) {
        const memberships = await listMemberships();
        res.json({
            memberships: memberships.filter((m) => m.email.toLowerCase() === member.email.toLowerCase()),
        });
        return;
    }
    res.status(401).json({ error: "Unauthorized" });
});
publicAndCrudRouter.post("/memberships", async (req, res) => {
    const { planId, billingCycle, fullName, email, mobile, city, panNumber } = req.body;
    if (!planId || !fullName || !email || !mobile || !city) {
        res.status(400).json({ error: "Please complete all required membership fields." });
        return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email))) {
        res.status(400).json({ error: "Please enter a valid email address." });
        return;
    }
    if (String(mobile).replace(/\D/g, "").length < 10) {
        res.status(400).json({ error: "Please enter a valid 10-digit mobile number." });
        return;
    }
    if (planId !== "free") {
        res.status(400).json({
            error: "Paid memberships must be processed via Razorpay checkout verification.",
        });
        return;
    }
    const rand = Math.floor(1000 + Math.random() * 9000);
    const memberId = `AF-MEM-2026-${rand}`;
    const certificateCode = `CERT-AF-2026-${rand}`;
    const membership = await createMembership({
        memberId,
        planId: "free",
        planName: "Community Supporter",
        billingCycle: billingCycle === "annual" ? "annual" : "monthly",
        amount: 0,
        fullName: String(fullName).trim(),
        email: String(email).trim().toLowerCase(),
        mobile: String(mobile).trim(),
        city: String(city).trim(),
        panNumber: String(panNumber || "").trim().toUpperCase(),
        paymentMethod: "free",
        paymentStatus: "free",
        membershipStatus: "active",
        razorpayOrderId: "",
        razorpayPaymentId: "",
        certificateCode,
    });
    res.status(201).json({ membership });
});
publicAndCrudRouter.patch("/memberships", requireAdmin(["super_admin", "editor"]), async (req, res) => {
    const { id, membershipStatus } = req.body;
    if (!id || !membershipStatus) {
        res.status(400).json({ error: "id and membershipStatus required" });
        return;
    }
    const updated = await updateMembership(id, { membershipStatus });
    if (!updated) {
        res.status(404).json({ error: "Membership not found" });
        return;
    }
    res.json({ membership: updated });
});
publicAndCrudRouter.get("/donations", async (req, res) => {
    const admin = await getAdminFromRequest(req);
    const member = await getMemberFromRequest(req);
    if (admin) {
        const donations = await listDonations();
        res.json({ donations });
        return;
    }
    if (member) {
        const donations = await listDonations();
        res.json({
            donations: donations.filter((d) => d.email.toLowerCase() === member.email.toLowerCase()),
        });
        return;
    }
    res.status(401).json({ error: "Unauthorized" });
});
/* ---------------- VOLUNTEERS, NEWSLETTER, CONTACT, CSR, SETTINGS, UPLOAD ---------------- */
publicAndCrudRouter.get("/volunteers", requireAdmin(), async (_req, res) => {
    const volunteers = await listVolunteers();
    res.json({ volunteers });
});
publicAndCrudRouter.post("/volunteers", async (req, res) => {
    const { fullName, email, phone, city, opportunity, availability, skills } = req.body;
    if (!fullName || !email || !phone || !city) {
        res.status(400).json({ error: "Full name, email, phone, and city are required." });
        return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email))) {
        res.status(400).json({ error: "Invalid email address." });
        return;
    }
    if (String(phone).replace(/\D/g, "").length < 10) {
        res.status(400).json({ error: "Enter a valid 10-digit phone number." });
        return;
    }
    const volunteer = await createVolunteer({
        fullName: String(fullName).trim(),
        email: String(email).trim().toLowerCase(),
        phone: String(phone).trim(),
        city: String(city).trim(),
        opportunity: String(opportunity || "Rural Teaching Fellow"),
        availability: String(availability || "Weekends"),
        skills: String(skills || "").trim(),
    });
    res.status(201).json({ volunteer });
});
publicAndCrudRouter.patch("/volunteers", requireAdmin(["super_admin", "editor"]), async (req, res) => {
    const { id, status } = req.body;
    const updated = await updateVolunteerStatus(id, status);
    if (!updated) {
        res.status(404).json({ error: "Volunteer not found" });
        return;
    }
    res.json({ volunteer: updated });
});
publicAndCrudRouter.get("/newsletter", requireAdmin(), async (_req, res) => {
    const subscribers = await listNewsletter();
    res.json({ subscribers });
});
publicAndCrudRouter.post("/newsletter", async (req, res) => {
    const { email } = req.body;
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim())) {
        res.status(400).json({ error: "Please enter a valid email address." });
        return;
    }
    const result = await subscribeNewsletter(String(email));
    res.status(result.alreadyExists ? 200 : 201).json({
        message: result.alreadyExists
            ? "You are already subscribed to our newsletter."
            : "Thank you for subscribing to Anupama Foundation updates!",
        subscriber: result.record,
    });
});
publicAndCrudRouter.delete("/newsletter", requireAdmin(["super_admin", "editor"]), async (req, res) => {
    const id = String(req.query.id || "");
    if (!id) {
        res.status(400).json({ error: "Subscriber id required" });
        return;
    }
    const ok = await deleteNewsletter(id);
    if (!ok) {
        res.status(404).json({ error: "Not found" });
        return;
    }
    res.json({ success: true });
});
publicAndCrudRouter.get("/contact", requireAdmin(), async (_req, res) => {
    const enquiries = await listContactEnquiries();
    res.json({ enquiries });
});
publicAndCrudRouter.post("/contact", async (req, res) => {
    const { fullName, email, phone, subject, message } = req.body;
    if (!fullName || !email || !subject || !message) {
        res.status(400).json({ error: "Please fill in all required fields." });
        return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email))) {
        res.status(400).json({ error: "Please enter a valid email address." });
        return;
    }
    const enquiry = await createContactEnquiry({
        fullName: String(fullName).trim(),
        email: String(email).trim().toLowerCase(),
        phone: String(phone || "").trim(),
        subject: String(subject).trim(),
        message: String(message).trim(),
    });
    res.status(201).json({ enquiry });
});
publicAndCrudRouter.patch("/contact", requireAdmin(["super_admin", "editor"]), async (req, res) => {
    const { id, status } = req.body;
    const updated = await updateContactEnquiryStatus(id, status);
    if (!updated) {
        res.status(404).json({ error: "Enquiry not found" });
        return;
    }
    res.json({ enquiry: updated });
});
publicAndCrudRouter.get("/csr", requireAdmin(), async (_req, res) => {
    const inquiries = await listCsrInquiries();
    res.json({ inquiries });
});
publicAndCrudRouter.post("/csr", async (req, res) => {
    const { companyName, contactName, workEmail, phone, focusArea, budgetRange, message } = req.body;
    if (!companyName || !contactName || !workEmail || !phone || !focusArea || !budgetRange || !message) {
        res.status(400).json({ error: "All CSR partnership inquiry fields are required." });
        return;
    }
    const inquiry = await createCsrInquiry({
        companyName: String(companyName).trim(),
        contactName: String(contactName).trim(),
        workEmail: String(workEmail).trim().toLowerCase(),
        phone: String(phone).trim(),
        focusArea: String(focusArea),
        budgetRange: String(budgetRange),
        message: String(message).trim(),
    });
    res.status(201).json({ inquiry });
});
publicAndCrudRouter.patch("/csr", requireAdmin(["super_admin", "editor"]), async (req, res) => {
    const { id, status } = req.body;
    if (!id || !status) {
        res.status(400).json({ error: "id and status are required" });
        return;
    }
    const updated = await updateCsrInquiryStatus(id, status);
    if (!updated) {
        res.status(404).json({ error: "CSR inquiry not found" });
        return;
    }
    res.json({ inquiry: updated });
});
publicAndCrudRouter.get("/settings", async (_req, res) => {
    const settings = await getSettings();
    res.json({ settings });
});
publicAndCrudRouter.patch("/settings", requireAdmin(["super_admin"]), async (req, res) => {
    const settings = await updateSettings(req.body);
    res.json({ settings });
});
publicAndCrudRouter.post("/upload", requireAdmin(["super_admin", "editor"]), upload.single("file"), async (req, res) => {
    try {
        if (!req.file) {
            res.status(400).json({ error: "No file uploaded" });
            return;
        }
        const resourceType = req.file.mimetype.startsWith("video/") ? "video" : "image";
        const result = await uploadMediaBuffer(req.file.buffer, req.file.originalname, resourceType);
        res.status(201).json(result);
    }
    catch {
        res.status(500).json({ error: "Upload failed" });
    }
});
