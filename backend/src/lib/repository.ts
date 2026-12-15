import fs from "fs/promises";
import path from "path";
import { connectDB, isMongoConfigured } from "./db.js";
import {
  mongoose,
  AdminUser,
  BlogPost,
  Campaign,
  ContactEnquiry,
  CsrInquiry,
  Donation,
  Event,
  EventRegistration,
  GalleryItem,
  Membership,
  NewsletterSubscriber,
  PaymentTransaction,
  Volunteer,
  WebsiteSettings,
} from "../models/index.js";
import {
  type BlogItem,
  type CampaignItem,
  type ContactEnquiryRecord,
  type CsrInquiryRecord,
  type DonationRecord,
  type EventItem,
  type EventRegistrationRecord,
  type GalleryRecord,
  INITIAL_BLOGS,
  INITIAL_CAMPAIGNS,
  INITIAL_DONATIONS,
  INITIAL_EVENTS,
  INITIAL_GALLERY,
  INITIAL_MEMBERSHIPS,
  INITIAL_SETTINGS,
  INITIAL_TRANSACTIONS,
  INITIAL_VOLUNTEERS,
  type MembershipRecord,
  type NewsletterRecord,
  type PaymentTransactionRecord,
  type VolunteerRecord,
  type WebsiteSettingsData,
} from "./seed-data.js";
import { hashPassword } from "./auth.js";

interface LocalStore {
  events: EventItem[];
  eventRegistrations: EventRegistrationRecord[];
  blogs: BlogItem[];
  campaigns: CampaignItem[];
  gallery: GalleryRecord[];
  memberships: MembershipRecord[];
  donations: DonationRecord[];
  volunteers: VolunteerRecord[];
  newsletter: NewsletterRecord[];
  contactEnquiries: ContactEnquiryRecord[];
  csrInquiries: CsrInquiryRecord[];
  transactions: PaymentTransactionRecord[];
  settings: WebsiteSettingsData;
}

const LOCAL_DIR = path.join(process.cwd(), ".local-data");
const LOCAL_FILE = path.join(LOCAL_DIR, "store.json");

function createInitialLocalStore(): LocalStore {
  return {
    events: INITIAL_EVENTS,
    eventRegistrations: [
      {
        id: "reg-1",
        eventId: "evt-1",
        eventTitle: "Mega Rural Health & Eye Camp",
        role: "volunteer",
        fullName: "Neha Mohapatra",
        email: "neha.m@example.com",
        phone: "+91 98610 11234",
        city: "Bhubaneswar",
        notes: "Nursing student willing to help with registration desk",
        registrationCode: "EVT-2026-8841",
        createdAt: "2026-12-03T10:15:00Z",
      },
    ],
    blogs: INITIAL_BLOGS,
    campaigns: INITIAL_CAMPAIGNS,
    gallery: INITIAL_GALLERY,
    memberships: INITIAL_MEMBERSHIPS,
    donations: INITIAL_DONATIONS,
    volunteers: INITIAL_VOLUNTEERS,
    newsletter: [
      {
        id: "nl-1",
        email: "supporter@anupamafoundation.org",
        status: "active",
        createdAt: "2026-11-12T08:00:00Z",
      },
    ],
    contactEnquiries: [
      {
        id: "ce-1",
        fullName: "Vikram Sethi",
        email: "vikram.sethi@example.com",
        phone: "+91 99371 45678",
        subject: "80G Tax Exemption Certificate",
        message: "Kindly share the consolidated FY 2025-26 80G statement.",
        status: "new",
        createdAt: "2026-12-05T12:30:00Z",
      },
    ],
    csrInquiries: [
      {
        id: "csr-1",
        companyName: "Kalinga Tech Solutions",
        contactName: "Siddharth Rao",
        workEmail: "csr@kalingatech.example.com",
        phone: "+91 98220 77889",
        focusArea: "Rural Digital Classrooms",
        budgetRange: "₹10L – ₹25L",
        message: "Interested in adopting 5 rural schools in Khordha district.",
        status: "contacted",
        createdAt: "2026-12-02T15:20:00Z",
      },
    ],
    transactions: INITIAL_TRANSACTIONS,
    settings: INITIAL_SETTINGS,
  };
}

async function readLocalStore(): Promise<LocalStore> {
  try {
    const raw = await fs.readFile(LOCAL_FILE, "utf-8");
    return JSON.parse(raw) as LocalStore;
  } catch {
    const initial = createInitialLocalStore();
    await writeLocalStore(initial);
    return initial;
  }
}

async function writeLocalStore(data: LocalStore): Promise<void> {
  await fs.mkdir(LOCAL_DIR, { recursive: true });
  await fs.writeFile(LOCAL_FILE, JSON.stringify(data, null, 2), "utf-8");
}

function mapDoc<T>(doc: Record<string, unknown>): T {
  const { _id, __v, ...rest } = doc;
  return { id: String(_id || rest.id || ""), ...rest } as T;
}

let mongoSeeded = false;

export async function ensureMongoSeeded(): Promise<void> {
  if (!isMongoConfigured() || mongoSeeded) return;
  await connectDB();

  const adminCount = await AdminUser.countDocuments();
  if (adminCount === 0) {
    const adminEmail = process.env.ADMIN_SEED_EMAIL || "admin@anupamafoundation.org";
    const adminPassword = process.env.ADMIN_SEED_PASSWORD || "anupama@2026";
    await AdminUser.create({
      name: "Ananya Mishra",
      email: adminEmail,
      passwordHash: await hashPassword(adminPassword),
      role: "super_admin",
      active: true,
    });
  }

  if ((await Event.countDocuments()) === 0) {
    await Event.insertMany(INITIAL_EVENTS.map(({ id: _id, ...rest }) => rest));
  }
  if ((await BlogPost.countDocuments()) === 0) {
    await BlogPost.insertMany(INITIAL_BLOGS.map(({ id: _id, ...rest }) => rest));
  }
  if ((await Campaign.countDocuments()) === 0) {
    await Campaign.insertMany(INITIAL_CAMPAIGNS.map(({ id: _id, ...rest }) => rest));
  }
  if ((await GalleryItem.countDocuments()) === 0) {
    await GalleryItem.insertMany(INITIAL_GALLERY.map(({ id: _id, ...rest }) => rest));
  }
  if ((await Membership.countDocuments()) === 0) {
    await Membership.insertMany(INITIAL_MEMBERSHIPS.map(({ id: _id, ...rest }) => rest));
  }
  if ((await Donation.countDocuments()) === 0) {
    await Donation.insertMany(INITIAL_DONATIONS.map(({ id: _id, ...rest }) => rest));
  }
  if ((await Volunteer.countDocuments()) === 0) {
    await Volunteer.insertMany(INITIAL_VOLUNTEERS.map(({ id: _id, ...rest }) => rest));
  }
  if ((await PaymentTransaction.countDocuments()) === 0) {
    await PaymentTransaction.insertMany(INITIAL_TRANSACTIONS.map(({ id: _id, ...rest }) => rest));
  }
  if ((await EventRegistration.countDocuments()) === 0) {
    await EventRegistration.create({
      eventId: "evt-1",
      eventTitle: "Mega Rural Health & Eye Camp",
      role: "volunteer",
      fullName: "Neha Mohapatra",
      email: "neha.m@example.com",
      phone: "+91 98610 11234",
      city: "Bhubaneswar",
      notes: "Nursing student willing to help with registration desk",
      registrationCode: "EVT-2026-8841",
    });
  }
  if ((await NewsletterSubscriber.countDocuments()) === 0) {
    await NewsletterSubscriber.create({
      email: "supporter@anupamafoundation.org",
      status: "active",
    });
  }
  if ((await ContactEnquiry.countDocuments()) === 0) {
    await ContactEnquiry.create({
      fullName: "Vikram Sethi",
      email: "vikram.sethi@example.com",
      phone: "+91 99371 45678",
      subject: "80G Tax Exemption Certificate",
      message: "Kindly share the consolidated FY 2025-26 80G statement.",
      status: "new",
    });
  }
  if ((await CsrInquiry.countDocuments()) === 0) {
    await CsrInquiry.create({
      companyName: "Kalinga Tech Solutions",
      contactName: "Siddharth Rao",
      workEmail: "csr@kalingatech.example.com",
      phone: "+91 98220 77889",
      focusArea: "Rural Digital Classrooms",
      budgetRange: "₹10L – ₹25L",
      message: "Interested in adopting 5 rural schools in Khordha district.",
      status: "contacted",
    });
  }
  if ((await WebsiteSettings.countDocuments()) === 0) {
    await WebsiteSettings.create({ key: "global", ...INITIAL_SETTINGS });
  }
  mongoSeeded = true;
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export async function listEvents(): Promise<EventItem[]> {
  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const docs = await Event.find().sort({ date: 1 }).lean();
    return docs.map((d) => mapDoc<EventItem>(d as Record<string, unknown>));
  }
  const store = await readLocalStore();
  return [...store.events].sort((a, b) => a.date.localeCompare(b.date));
}

export async function getEventBySlug(slug: string): Promise<EventItem | null> {
  const events = await listEvents();
  return events.find((e) => e.slug === slug || e.id === slug) || null;
}

export async function createEvent(input: Omit<EventItem, "id">): Promise<EventItem> {
  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const created = await Event.create(input);
    return mapDoc<EventItem>(created.toObject());
  }
  const store = await readLocalStore();
  const item: EventItem = { id: `evt-${Date.now()}`, ...input };
  store.events.unshift(item);
  await writeLocalStore(store);
  return item;
}

export async function updateEvent(id: string, patch: Partial<EventItem>): Promise<EventItem | null> {
  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const updated = await Event.findByIdAndUpdate(id, patch, { new: true }).lean();
    return updated ? mapDoc<EventItem>(updated as Record<string, unknown>) : null;
  }
  const store = await readLocalStore();
  const idx = store.events.findIndex((e) => e.id === id);
  if (idx === -1) return null;
  store.events[idx] = { ...store.events[idx], ...patch };
  await writeLocalStore(store);
  return store.events[idx];
}

export async function deleteEvent(id: string): Promise<boolean> {
  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const res = await Event.findByIdAndDelete(id);
    return Boolean(res);
  }
  const store = await readLocalStore();
  const prevLen = store.events.length;
  store.events = store.events.filter((e) => e.id !== id);
  await writeLocalStore(store);
  return store.events.length < prevLen;
}

export async function listEventRegistrations(): Promise<EventRegistrationRecord[]> {
  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const docs = await EventRegistration.find().sort({ createdAt: -1 }).lean();
    return docs.map((d) => mapDoc<EventRegistrationRecord>(d as Record<string, unknown>));
  }
  const store = await readLocalStore();
  return store.eventRegistrations;
}

export async function createEventRegistration(
  input: Omit<EventRegistrationRecord, "id" | "registrationCode" | "createdAt">
): Promise<EventRegistrationRecord> {
  const registrationCode = `EVT-2026-${Math.floor(1000 + Math.random() * 9000)}`;
  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const created = await EventRegistration.create({ ...input, registrationCode });
    await Event.findByIdAndUpdate(input.eventId, { $inc: { registeredCount: 1 } }).catch(() => {});
    return mapDoc<EventRegistrationRecord>(created.toObject());
  }
  const store = await readLocalStore();
  const record: EventRegistrationRecord = {
    id: `reg-${Date.now()}`,
    ...input,
    registrationCode,
    createdAt: new Date().toISOString(),
  };
  store.eventRegistrations.unshift(record);
  const evt = store.events.find((e) => e.id === input.eventId || e.slug === input.eventId);
  if (evt) evt.registeredCount += 1;
  await writeLocalStore(store);
  return record;
}

export async function listBlogs(includeDrafts = false): Promise<BlogItem[]> {
  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const query = includeDrafts ? {} : { status: "published" };
    const docs = await BlogPost.find(query).sort({ createdAt: -1 }).lean();
    return docs.map((d) => mapDoc<BlogItem>(d as Record<string, unknown>));
  }
  const store = await readLocalStore();
  return includeDrafts ? store.blogs : store.blogs.filter((b) => b.status === "published");
}

export async function getBlogBySlug(slug: string): Promise<BlogItem | null> {
  const blogs = await listBlogs(true);
  return blogs.find((b) => b.slug === slug || b.id === slug) || null;
}

export async function createBlog(input: Omit<BlogItem, "id">): Promise<BlogItem> {
  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const created = await BlogPost.create(input);
    return mapDoc<BlogItem>(created.toObject());
  }
  const store = await readLocalStore();
  const item: BlogItem = { id: `blog-${Date.now()}`, ...input };
  store.blogs.unshift(item);
  await writeLocalStore(store);
  return item;
}

export async function updateBlog(id: string, patch: Partial<BlogItem>): Promise<BlogItem | null> {
  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const updated = await BlogPost.findByIdAndUpdate(id, patch, { new: true }).lean();
    return updated ? mapDoc<BlogItem>(updated as Record<string, unknown>) : null;
  }
  const store = await readLocalStore();
  const idx = store.blogs.findIndex((b) => b.id === id);
  if (idx === -1) return null;
  store.blogs[idx] = { ...store.blogs[idx], ...patch };
  await writeLocalStore(store);
  return store.blogs[idx];
}

export async function deleteBlog(id: string): Promise<boolean> {
  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const res = await BlogPost.findByIdAndDelete(id);
    return Boolean(res);
  }
  const store = await readLocalStore();
  const prevLen = store.blogs.length;
  store.blogs = store.blogs.filter((b) => b.id !== id);
  await writeLocalStore(store);
  return store.blogs.length < prevLen;
}

export async function listCampaigns(): Promise<CampaignItem[]> {
  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const docs = await Campaign.find().sort({ featured: -1, createdAt: -1 }).lean();
    return docs.map((d) => mapDoc<CampaignItem>(d as Record<string, unknown>));
  }
  const store = await readLocalStore();
  return store.campaigns;
}

export async function createCampaign(input: Omit<CampaignItem, "id">): Promise<CampaignItem> {
  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const created = await Campaign.create(input);
    return mapDoc<CampaignItem>(created.toObject());
  }
  const store = await readLocalStore();
  const item: CampaignItem = { id: `camp-${Date.now()}`, ...input };
  store.campaigns.unshift(item);
  await writeLocalStore(store);
  return item;
}

export async function updateCampaign(
  id: string,
  patch: Partial<CampaignItem>
): Promise<CampaignItem | null> {
  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const updated = await Campaign.findByIdAndUpdate(id, patch, { new: true }).lean();
    return updated ? mapDoc<CampaignItem>(updated as Record<string, unknown>) : null;
  }
  const store = await readLocalStore();
  const idx = store.campaigns.findIndex((c) => c.id === id);
  if (idx === -1) return null;
  store.campaigns[idx] = { ...store.campaigns[idx], ...patch };
  await writeLocalStore(store);
  return store.campaigns[idx];
}

export async function deleteCampaign(id: string): Promise<boolean> {
  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const res = await Campaign.findByIdAndDelete(id);
    return Boolean(res);
  }
  const store = await readLocalStore();
  const prev = store.campaigns.length;
  store.campaigns = store.campaigns.filter((c) => c.id !== id);
  await writeLocalStore(store);
  return store.campaigns.length < prev;
}

export async function listGallery(): Promise<GalleryRecord[]> {
  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const docs = await GalleryItem.find().sort({ featured: -1, createdAt: -1 }).lean();
    return docs.map((d) => mapDoc<GalleryRecord>(d as Record<string, unknown>));
  }
  const store = await readLocalStore();
  return store.gallery;
}

export async function createGalleryItem(input: Omit<GalleryRecord, "id">): Promise<GalleryRecord> {
  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const created = await GalleryItem.create(input);
    return mapDoc<GalleryRecord>(created.toObject());
  }
  const store = await readLocalStore();
  const item: GalleryRecord = { id: `gal-${Date.now()}`, ...input };
  store.gallery.unshift(item);
  await writeLocalStore(store);
  return item;
}

export async function deleteGalleryItem(id: string): Promise<boolean> {
  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const res = await GalleryItem.findByIdAndDelete(id);
    return Boolean(res);
  }
  const store = await readLocalStore();
  const prev = store.gallery.length;
  store.gallery = store.gallery.filter((g) => g.id !== id);
  await writeLocalStore(store);
  return store.gallery.length < prev;
}

export async function listMemberships(): Promise<MembershipRecord[]> {
  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const docs = await Membership.find().sort({ createdAt: -1 }).lean();
    return docs.map((d) => mapDoc<MembershipRecord>(d as Record<string, unknown>));
  }
  const store = await readLocalStore();
  return store.memberships;
}

export async function createMembership(
  input: Omit<MembershipRecord, "id" | "createdAt">
): Promise<MembershipRecord> {
  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const created = await Membership.create(input);
    return mapDoc<MembershipRecord>(created.toObject());
  }
  const store = await readLocalStore();
  const item: MembershipRecord = {
    id: `mem-${Date.now()}`,
    ...input,
    createdAt: new Date().toISOString(),
  };
  store.memberships.unshift(item);
  await writeLocalStore(store);
  return item;
}

export async function updateMembership(
  idOrOrderId: string,
  patch: Partial<MembershipRecord>
): Promise<MembershipRecord | null> {
  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const orFilters: Record<string, unknown>[] = [
      { razorpayOrderId: idOrOrderId },
      { memberId: idOrOrderId },
    ];
    if (/^[0-9a-fA-F]{24}$/.test(idOrOrderId)) {
      orFilters.push({ _id: idOrOrderId });
    }
    const updated = (await Membership.findOneAndUpdate(
      { $or: orFilters },
      patch,
      { new: true }
    ).lean()) as Record<string, unknown> | null;
    return updated ? mapDoc<MembershipRecord>(updated) : null;
  }
  const store = await readLocalStore();
  const idx = store.memberships.findIndex(
    (m) => m.id === idOrOrderId || m.razorpayOrderId === idOrOrderId || m.memberId === idOrOrderId
  );
  if (idx === -1) return null;
  store.memberships[idx] = { ...store.memberships[idx], ...patch };
  await writeLocalStore(store);
  return store.memberships[idx];
}

export async function listDonations(): Promise<DonationRecord[]> {
  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const docs = await Donation.find().sort({ createdAt: -1 }).lean();
    return docs.map((d) => mapDoc<DonationRecord>(d as Record<string, unknown>));
  }
  const store = await readLocalStore();
  return store.donations;
}

export async function createDonation(
  input: Omit<DonationRecord, "id" | "createdAt">
): Promise<DonationRecord> {
  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const created = await Donation.create(input);
    return mapDoc<DonationRecord>(created.toObject());
  }
  const store = await readLocalStore();
  const item: DonationRecord = {
    id: `don-${Date.now()}`,
    ...input,
    createdAt: new Date().toISOString(),
  };
  store.donations.unshift(item);
  await writeLocalStore(store);
  return item;
}

export async function updateDonationByOrder(
  orderId: string,
  patch: Partial<DonationRecord>
): Promise<DonationRecord | null> {
  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const existing = (await Donation.findOne({ razorpayOrderId: orderId }).lean()) as
      | Record<string, unknown>
      | null;
    if (!existing) return null;
    const wasPaid = existing.paymentStatus === "paid";
    const updated = (await Donation.findOneAndUpdate(
      { razorpayOrderId: orderId },
      patch,
      { new: true }
    ).lean()) as Record<string, unknown> | null;
    if (updated && !wasPaid && patch.paymentStatus === "paid") {
      await Campaign.findOneAndUpdate(
        { slug: String(updated.campaignSlug || "") },
        { $inc: { raisedAmount: Number(updated.amount || 0) } }
      ).catch(() => {});
    }
    return updated ? mapDoc<DonationRecord>(updated) : null;
  }
  const store = await readLocalStore();
  const idx = store.donations.findIndex((d) => d.razorpayOrderId === orderId || d.id === orderId);
  if (idx === -1) return null;
  const wasPaid = store.donations[idx].paymentStatus === "paid";
  store.donations[idx] = { ...store.donations[idx], ...patch };
  if (!wasPaid && patch.paymentStatus === "paid") {
    const camp = store.campaigns.find((c) => c.slug === store.donations[idx].campaignSlug);
    if (camp) camp.raisedAmount += store.donations[idx].amount;
  }
  await writeLocalStore(store);
  return store.donations[idx];
}

export async function listTransactions(): Promise<PaymentTransactionRecord[]> {
  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const docs = await PaymentTransaction.find().sort({ createdAt: -1 }).lean();
    return docs.map((d) => mapDoc<PaymentTransactionRecord>(d as Record<string, unknown>));
  }
  const store = await readLocalStore();
  return store.transactions;
}

export async function createTransaction(
  input: Omit<PaymentTransactionRecord, "id" | "createdAt">
): Promise<PaymentTransactionRecord> {
  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const created = await PaymentTransaction.create(input);
    return mapDoc<PaymentTransactionRecord>(created.toObject());
  }
  const store = await readLocalStore();
  const item: PaymentTransactionRecord = {
    id: `txn-${Date.now()}`,
    ...input,
    createdAt: new Date().toISOString(),
  };
  store.transactions.unshift(item);
  await writeLocalStore(store);
  return item;
}

export async function updateTransactionByOrder(
  orderId: string,
  patch: Partial<PaymentTransactionRecord>
): Promise<void> {
  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    await PaymentTransaction.findOneAndUpdate({ razorpayOrderId: orderId }, patch);
    return;
  }
  const store = await readLocalStore();
  const idx = store.transactions.findIndex((t) => t.razorpayOrderId === orderId);
  if (idx !== -1) {
    store.transactions[idx] = { ...store.transactions[idx], ...patch };
    await writeLocalStore(store);
  }
}

export async function listVolunteers(): Promise<VolunteerRecord[]> {
  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const docs = await Volunteer.find().sort({ createdAt: -1 }).lean();
    return docs.map((d) => mapDoc<VolunteerRecord>(d as Record<string, unknown>));
  }
  const store = await readLocalStore();
  return store.volunteers;
}

export async function createVolunteer(
  input: Omit<VolunteerRecord, "id" | "status" | "createdAt">
): Promise<VolunteerRecord> {
  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const created = await Volunteer.create({ ...input, status: "pending" });
    return mapDoc<VolunteerRecord>(created.toObject());
  }
  const store = await readLocalStore();
  const item: VolunteerRecord = {
    id: `vol-${Date.now()}`,
    ...input,
    status: "pending",
    createdAt: new Date().toISOString(),
  };
  store.volunteers.unshift(item);
  await writeLocalStore(store);
  return item;
}

export async function updateVolunteerStatus(
  id: string,
  status: VolunteerRecord["status"]
): Promise<VolunteerRecord | null> {
  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const updated = await Volunteer.findByIdAndUpdate(id, { status }, { new: true }).lean();
    return updated ? mapDoc<VolunteerRecord>(updated as Record<string, unknown>) : null;
  }
  const store = await readLocalStore();
  const idx = store.volunteers.findIndex((v) => v.id === id);
  if (idx === -1) return null;
  store.volunteers[idx].status = status;
  await writeLocalStore(store);
  return store.volunteers[idx];
}

export async function listNewsletter(): Promise<NewsletterRecord[]> {
  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const docs = await NewsletterSubscriber.find().sort({ createdAt: -1 }).lean();
    return docs.map((d) => mapDoc<NewsletterRecord>(d as Record<string, unknown>));
  }
  const store = await readLocalStore();
  return store.newsletter;
}

export async function subscribeNewsletter(
  email: string
): Promise<{ record: NewsletterRecord; alreadyExists: boolean }> {
  const normalized = email.trim().toLowerCase();
  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const existing = await NewsletterSubscriber.findOne({ email: normalized }).lean();
    if (existing) {
      return {
        record: mapDoc<NewsletterRecord>(existing as Record<string, unknown>),
        alreadyExists: true,
      };
    }
    const created = await NewsletterSubscriber.create({ email: normalized, status: "active" });
    return { record: mapDoc<NewsletterRecord>(created.toObject()), alreadyExists: false };
  }
  const store = await readLocalStore();
  const existing = store.newsletter.find((n) => n.email === normalized);
  if (existing) return { record: existing, alreadyExists: true };
  const record: NewsletterRecord = {
    id: `nl-${Date.now()}`,
    email: normalized,
    status: "active",
    createdAt: new Date().toISOString(),
  };
  store.newsletter.unshift(record);
  await writeLocalStore(store);
  return { record, alreadyExists: false };
}

export async function deleteNewsletter(id: string): Promise<boolean> {
  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const res = await NewsletterSubscriber.findByIdAndDelete(id);
    return Boolean(res);
  }
  const store = await readLocalStore();
  const prev = store.newsletter.length;
  store.newsletter = store.newsletter.filter((n) => n.id !== id);
  await writeLocalStore(store);
  return store.newsletter.length < prev;
}

export async function listContactEnquiries(): Promise<ContactEnquiryRecord[]> {
  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const docs = await ContactEnquiry.find().sort({ createdAt: -1 }).lean();
    return docs.map((d) => mapDoc<ContactEnquiryRecord>(d as Record<string, unknown>));
  }
  const store = await readLocalStore();
  return store.contactEnquiries;
}

export async function createContactEnquiry(
  input: Omit<ContactEnquiryRecord, "id" | "status" | "createdAt">
): Promise<ContactEnquiryRecord> {
  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const created = await ContactEnquiry.create({ ...input, status: "new" });
    return mapDoc<ContactEnquiryRecord>(created.toObject());
  }
  const store = await readLocalStore();
  const item: ContactEnquiryRecord = {
    id: `ce-${Date.now()}`,
    ...input,
    status: "new",
    createdAt: new Date().toISOString(),
  };
  store.contactEnquiries.unshift(item);
  await writeLocalStore(store);
  return item;
}

export async function updateContactEnquiryStatus(
  id: string,
  status: ContactEnquiryRecord["status"]
): Promise<ContactEnquiryRecord | null> {
  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const updated = await ContactEnquiry.findByIdAndUpdate(id, { status }, { new: true }).lean();
    return updated ? mapDoc<ContactEnquiryRecord>(updated as Record<string, unknown>) : null;
  }
  const store = await readLocalStore();
  const idx = store.contactEnquiries.findIndex((c) => c.id === id);
  if (idx === -1) return null;
  store.contactEnquiries[idx].status = status;
  await writeLocalStore(store);
  return store.contactEnquiries[idx];
}

export async function listCsrInquiries(): Promise<CsrInquiryRecord[]> {
  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const docs = await CsrInquiry.find().sort({ createdAt: -1 }).lean();
    return docs.map((d) => mapDoc<CsrInquiryRecord>(d as Record<string, unknown>));
  }
  const store = await readLocalStore();
  return store.csrInquiries;
}

export async function createCsrInquiry(
  input: Omit<CsrInquiryRecord, "id" | "status" | "createdAt">
): Promise<CsrInquiryRecord> {
  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const created = await CsrInquiry.create({ ...input, status: "new" });
    return mapDoc<CsrInquiryRecord>(created.toObject());
  }
  const store = await readLocalStore();
  const item: CsrInquiryRecord = {
    id: `csr-${Date.now()}`,
    ...input,
    status: "new",
    createdAt: new Date().toISOString(),
  };
  store.csrInquiries.unshift(item);
  await writeLocalStore(store);
  return item;
}

export async function updateCsrInquiryStatus(
  id: string,
  status: CsrInquiryRecord["status"]
): Promise<CsrInquiryRecord | null> {
  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    if (!mongoose.isValidObjectId(id)) return null;
    const updated = await CsrInquiry.findByIdAndUpdate(id, { status }, { new: true }).lean();
    return updated ? mapDoc<CsrInquiryRecord>(updated as Record<string, unknown>) : null;
  }
  const store = await readLocalStore();
  const idx = store.csrInquiries.findIndex((c) => c.id === id);
  if (idx === -1) return null;
  store.csrInquiries[idx].status = status;
  await writeLocalStore(store);
  return store.csrInquiries[idx];
}

export async function getSettings(): Promise<WebsiteSettingsData> {
  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const doc = await WebsiteSettings.findOne({ key: "global" }).lean();
    if (doc) {
      const { _id: _a, __v: _b, key: _c, ...rest } = doc as Record<string, unknown>;
      return rest as unknown as WebsiteSettingsData;
    }
  }
  const store = await readLocalStore();
  return store.settings;
}

export async function updateSettings(
  patch: Partial<WebsiteSettingsData>
): Promise<WebsiteSettingsData> {
  if (isMongoConfigured()) {
    await ensureMongoSeeded();
    const doc = await WebsiteSettings.findOneAndUpdate(
      { key: "global" },
      { $set: patch },
      { new: true, upsert: true }
    ).lean();
    const { _id: _a, __v: _b, key: _c, ...rest } = doc as Record<string, unknown>;
    return rest as unknown as WebsiteSettingsData;
  }
  const store = await readLocalStore();
  store.settings = { ...store.settings, ...patch };
  await writeLocalStore(store);
  return store.settings;
}
