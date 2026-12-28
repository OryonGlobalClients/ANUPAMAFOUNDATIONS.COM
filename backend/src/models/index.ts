import mongoose from "mongoose";
const { Schema, model, models } = mongoose;

const AdminUserSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ["super_admin", "editor", "viewer"], default: "editor" },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const EventSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true },
    description: { type: String, required: true },
    fullDetails: { type: String, default: "" },
    date: { type: String, required: true },
    displayDate: { type: String, required: true },
    time: { type: String, required: true },
    location: { type: String, required: true },
    cityFilter: { type: String, required: true },
    image: { type: String, required: true },
    galleryImages: [{ type: String }],
    status: { type: String, enum: ["upcoming", "past"], default: "upcoming" },
    featured: { type: Boolean, default: false },
    impactStats: { type: String, default: "" },
    capacity: { type: Number, default: 250 },
    registeredCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const EventRegistrationSchema = new Schema(
  {
    eventId: { type: String, required: true },
    eventTitle: { type: String, required: true },
    role: { type: String, enum: ["participant", "volunteer"], default: "participant" },
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, required: true, trim: true },
    city: { type: String, default: "" },
    notes: { type: String, default: "" },
    registrationCode: { type: String, required: true },
  },
  { timestamps: true }
);

const BlogPostSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true },
    excerpt: { type: String, required: true },
    content: { type: String, required: true },
    category: {
      type: String,
      required: true,
      enum: ["Education", "Healthcare", "Women Empowerment", "Field Stories", "Child Nutrition", "Disaster Relief"],
    },
    tags: [{ type: String }],
    author: { type: String, required: true },
    authorRole: { type: String, default: "Program Editorial Team" },
    publishedAt: { type: String, required: true },
    image: { type: String, required: true },
    featured: { type: Boolean, default: false },
    status: { type: String, enum: ["published", "draft"], default: "published" },
    readTime: { type: String, default: "4 min read" },
  },
  { timestamps: true }
);

const MembershipSchema = new Schema(
  {
    memberId: { type: String, required: true, unique: true },
    planId: { type: String, enum: ["free", "changemaker", "patron"], required: true },
    planName: { type: String, required: true },
    billingCycle: { type: String, enum: ["monthly", "annual"], default: "monthly" },
    amount: { type: Number, required: true, default: 0 },
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    mobile: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    panNumber: { type: String, default: "", uppercase: true, trim: true },
    paymentMethod: { type: String, enum: ["free", "upi", "card", "netbanking"], default: "upi" },
    paymentStatus: { type: String, enum: ["free", "pending", "paid", "failed"], default: "pending" },
    membershipStatus: { type: String, enum: ["active", "pending", "paused", "cancelled"], default: "pending" },
    razorpayOrderId: { type: String, default: "" },
    razorpayPaymentId: { type: String, default: "" },
    certificateCode: { type: String, required: true },
  },
  { timestamps: true }
);

const CampaignSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true },
    cause: {
      type: String,
      required: true,
      enum: ["Education", "Healthcare", "Women Empowerment", "Child Nutrition", "Disaster Relief"],
    },
    shortDescription: { type: String, required: true },
    fullDescription: { type: String, default: "" },
    targetAmount: { type: Number, required: true },
    raisedAmount: { type: Number, default: 0 },
    image: { type: String, required: true },
    featured: { type: Boolean, default: false },
    status: { type: String, enum: ["active", "completed", "paused"], default: "active" },
    location: { type: String, default: "Odisha & Jharkhand" },
    beneficiariesCount: { type: String, default: "500+ Beneficiaries" },
  },
  { timestamps: true }
);

const DonationSchema = new Schema(
  {
    receiptId: { type: String, required: true, unique: true },
    donorName: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    mobile: { type: String, required: true, trim: true },
    panNumber: { type: String, default: "", uppercase: true, trim: true },
    city: { type: String, default: "" },
    campaignSlug: { type: String, default: "general" },
    campaignTitle: { type: String, required: true },
    amount: { type: Number, required: true },
    frequency: { type: String, enum: ["one-time", "monthly"], default: "one-time" },
    anonymous: { type: Boolean, default: false },
    tributeNote: { type: String, default: "" },
    paymentMethod: { type: String, enum: ["upi", "card", "netbanking"], default: "upi" },
    paymentStatus: { type: String, enum: ["pending", "paid", "failed"], default: "pending" },
    razorpayOrderId: { type: String, default: "" },
    razorpayPaymentId: { type: String, default: "" },
  },
  { timestamps: true }
);

const PaymentTransactionSchema = new Schema(
  {
    txnRef: { type: String, required: true, unique: true },
    purpose: { type: String, enum: ["donation", "membership"], required: true },
    relatedId: { type: String, required: true },
    payerName: { type: String, required: true },
    payerEmail: { type: String, required: true },
    amount: { type: Number, required: true },
    currency: { type: String, default: "INR" },
    method: { type: String, default: "upi" },
    razorpayOrderId: { type: String, required: true },
    razorpayPaymentId: { type: String, default: "" },
    status: { type: String, enum: ["created", "captured", "failed"], default: "created" },
    verified: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const VolunteerSchema = new Schema(
  {
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    opportunity: { type: String, required: true },
    availability: { type: String, default: "Weekends" },
    skills: { type: String, default: "" },
    status: { type: String, enum: ["pending", "approved", "active", "archived"], default: "pending" },
  },
  { timestamps: true }
);

const GalleryItemSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    type: { type: String, enum: ["photo", "video"], default: "photo" },
    category: {
      type: String,
      enum: ["Education", "Healthcare", "Women Empowerment", "Community Events", "Relief Drives"],
      default: "Education",
    },
    album: { type: String, default: "General Impact" },
    location: { type: String, default: "Odisha" },
    dateLabel: { type: String, default: "Dec 2026" },
    mediaUrl: { type: String, required: true },
    thumbnailUrl: { type: String, default: "" },
    duration: { type: String, default: "" },
    description: { type: String, default: "" },
    featured: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const NewsletterSubscriberSchema = new Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    status: { type: String, enum: ["active", "unsubscribed"], default: "active" },
  },
  { timestamps: true }
);

const ContactEnquirySchema = new Schema(
  {
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, default: "" },
    subject: { type: String, required: true },
    message: { type: String, required: true },
    status: { type: String, enum: ["new", "in-review", "resolved"], default: "new" },
  },
  { timestamps: true }
);

const CsrInquirySchema = new Schema(
  {
    companyName: { type: String, required: true, trim: true },
    contactName: { type: String, required: true, trim: true },
    workEmail: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, required: true, trim: true },
    focusArea: { type: String, required: true },
    budgetRange: { type: String, required: true },
    message: { type: String, required: true },
    status: { type: String, enum: ["new", "contacted", "partnered"], default: "new" },
  },
  { timestamps: true }
);

const WebsiteSettingsSchema = new Schema(
  {
    key: { type: String, unique: true, default: "global" },
    phone: { type: String, default: "+91 99375 00564" },
    email: { type: String, default: "info@anupamafoundations.com" },
    address: { type: String, default: "ANUPAMA FOUNDATION, Pipili, Siriapur, Block Chaka, Pipili, Puri - 752104, Odisha" },
    taxExemptionBadge: { type: String, default: "80G Tax Exempt" },
    registrationNumber: { type: String, default: "10672629" },
    twelveABNumber: { type: String, default: "22936239" },
    eightyGNumber: { type: String, default: "10225326" },
    csr1Number: { type: String, default: "GG23628" },
    darpanId: { type: String, default: "OR/2020/0259523" },
    livesImpacted: { type: String, default: "50,000+" },
    villagesReached: { type: String, default: "120+" },
    activeProjects: { type: String, default: "45+" },
    fundsToPrograms: { type: String, default: "92%" },
  },
  { timestamps: true }
);

export const AdminUser = models.AdminUser || model("AdminUser", AdminUserSchema);
export const Event = models.Event || model("Event", EventSchema);
export const EventRegistration =
  models.EventRegistration || model("EventRegistration", EventRegistrationSchema);
export const BlogPost = models.BlogPost || model("BlogPost", BlogPostSchema);
export const Membership = models.Membership || model("Membership", MembershipSchema);
export const Campaign = models.Campaign || model("Campaign", CampaignSchema);
export const Donation = models.Donation || model("Donation", DonationSchema);
export const PaymentTransaction =
  models.PaymentTransaction || model("PaymentTransaction", PaymentTransactionSchema);
export const Volunteer = models.Volunteer || model("Volunteer", VolunteerSchema);
export const GalleryItem = models.GalleryItem || model("GalleryItem", GalleryItemSchema);
export const NewsletterSubscriber =
  models.NewsletterSubscriber || model("NewsletterSubscriber", NewsletterSubscriberSchema);
export const ContactEnquiry =
  models.ContactEnquiry || model("ContactEnquiry", ContactEnquirySchema);
export const CsrInquiry = models.CsrInquiry || model("CsrInquiry", CsrInquirySchema);
export const WebsiteSettings =
  models.WebsiteSettings || model("WebsiteSettings", WebsiteSettingsSchema);
const MemberCredentialSchema = new Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
  },
  { timestamps: true }
);

const PasswordResetOtpSchema = new Schema(
  {
    email: { type: String, required: true, lowercase: true, trim: true },
    accountType: { type: String, enum: ["admin", "member"], required: true },
    otpHash: { type: String, required: true },
    expiresAt: { type: Date, required: true },
    attempts: { type: Number, default: 0 },
    used: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const MemberCredential =
  models.MemberCredential || model("MemberCredential", MemberCredentialSchema);
export const PasswordResetOtp =
  models.PasswordResetOtp || model("PasswordResetOtp", PasswordResetOtpSchema);
export { mongoose };
