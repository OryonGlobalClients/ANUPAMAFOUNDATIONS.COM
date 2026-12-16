export interface EventItem {
  id: string;
  title: string;
  slug: string;
  description: string;
  fullDetails: string;
  date: string;
  displayDate: string;
  time: string;
  location: string;
  cityFilter: "Bhubaneswar" | "Cuttack" | "Ranchi" | "Online";
  image: string;
  galleryImages: string[];
  status: "upcoming" | "past";
  featured: boolean;
  impactStats: string;
  capacity: number;
  registeredCount: number;
}

export interface BlogItem {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category:
    | "Education"
    | "Healthcare"
    | "Women Empowerment"
    | "Field Stories"
    | "Child Nutrition"
    | "Disaster Relief";
  tags: string[];
  author: string;
  authorRole: string;
  publishedAt: string;
  image: string;
  featured: boolean;
  status: "published" | "draft";
  readTime: string;
}

export interface CampaignItem {
  id: string;
  title: string;
  slug: string;
  cause:
    | "Education"
    | "Healthcare"
    | "Women Empowerment"
    | "Child Nutrition"
    | "Disaster Relief";
  shortDescription: string;
  fullDescription: string;
  targetAmount: number;
  raisedAmount: number;
  image: string;
  featured: boolean;
  status: "active" | "completed" | "paused";
  location: string;
  beneficiariesCount: string;
}

export interface GalleryRecord {
  id: string;
  title: string;
  type: "photo" | "video";
  category:
    | "Education"
    | "Healthcare"
    | "Women Empowerment"
    | "Community Events"
    | "Relief Drives";
  album: string;
  location: string;
  dateLabel: string;
  mediaUrl: string;
  thumbnailUrl: string;
  duration: string;
  description: string;
  featured: boolean;
}

export interface MembershipRecord {
  id: string;
  memberId: string;
  planId: "free" | "changemaker" | "patron";
  planName: string;
  billingCycle: "monthly" | "annual";
  amount: number;
  fullName: string;
  email: string;
  mobile: string;
  city: string;
  panNumber: string;
  paymentMethod: "free" | "upi" | "card" | "netbanking";
  paymentStatus: "free" | "pending" | "paid" | "failed";
  membershipStatus: "active" | "pending" | "paused" | "cancelled";
  razorpayOrderId: string;
  razorpayPaymentId: string;
  certificateCode: string;
  createdAt: string;
}

export interface DonationRecord {
  id: string;
  receiptId: string;
  donorName: string;
  email: string;
  mobile: string;
  panNumber: string;
  city: string;
  campaignSlug: string;
  campaignTitle: string;
  amount: number;
  frequency: "one-time" | "monthly";
  anonymous: boolean;
  tributeNote: string;
  paymentMethod: "upi" | "card" | "netbanking";
  paymentStatus: "pending" | "paid" | "failed";
  razorpayOrderId: string;
  razorpayPaymentId: string;
  createdAt: string;
}

export interface VolunteerRecord {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  city: string;
  opportunity: string;
  availability: string;
  skills: string;
  status: "pending" | "approved" | "active" | "archived";
  createdAt: string;
}

export interface EventRegistrationRecord {
  id: string;
  eventId: string;
  eventTitle: string;
  role: "participant" | "volunteer";
  fullName: string;
  email: string;
  phone: string;
  city: string;
  notes: string;
  registrationCode: string;
  createdAt: string;
}

export interface NewsletterRecord {
  id: string;
  email: string;
  status: "active" | "unsubscribed";
  createdAt: string;
}

export interface ContactEnquiryRecord {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: "new" | "in-review" | "resolved";
  createdAt: string;
}

export interface CsrInquiryRecord {
  id: string;
  companyName: string;
  contactName: string;
  workEmail: string;
  phone: string;
  focusArea: string;
  budgetRange: string;
  message: string;
  status: "new" | "contacted" | "partnered";
  createdAt: string;
}

export interface PaymentTransactionRecord {
  id: string;
  txnRef: string;
  purpose: "donation" | "membership";
  relatedId: string;
  payerName: string;
  payerEmail: string;
  amount: number;
  currency: string;
  method: string;
  razorpayOrderId: string;
  razorpayPaymentId: string;
  status: "created" | "captured" | "failed";
  verified: boolean;
  createdAt: string;
}

export interface WebsiteSettingsData {
  phone: string;
  email: string;
  address: string;
  taxExemptionBadge: string;
  registrationNumber: string;
  twelveABNumber: string;
  eightyGNumber: string;
  csr1Number: string;
  darpanId: string;
  livesImpacted: string;
  villagesReached: string;
  activeProjects: string;
  fundsToPrograms: string;
}

export const INITIAL_EVENTS: EventItem[] = [
  {
    id: "evt-1",
    title: "Mega Rural Health & Eye Camp",
    slug: "mega-rural-health-and-eye-camp",
    description:
      "Participate in our flagship medical outreach offering free cataract screenings, maternal check-ups, and essential medicines for rural families.",
    fullDetails:
      "Anupama Foundation, in partnership with regional ophthalmologists and community health officers, is organizing a comprehensive one-day Mega Rural Health & Eye Camp in Khordha district. Services include free vision testing, prescription eyeglasses distribution, blood pressure & diabetes screening, pediatric consultations, and free generic medicine kits for over 600 villagers.",
    date: "2026-12-15",
    displayDate: "Dec 15, 2026",
    time: "9:00 AM – 4:00 PM",
    location: "Khordha, Odisha",
    cityFilter: "Bhubaneswar",
    image: "/images/event-health-camp.jpg",
    galleryImages: [
      "/images/event-health-camp.jpg",
      "/images/hero-community.jpg",
    ],
    status: "upcoming",
    featured: true,
    impactStats: "Target: 600+ Villagers Screened",
    capacity: 300,
    registeredCount: 184,
  },
  {
    id: "evt-2",
    title: "Women's Skill Development Workshop",
    slug: "womens-skill-development-workshop",
    description:
      "Hands-on tailoring, digital bookkeeping, and self-help group micro-enterprise training for 120 rural women entrepreneurs.",
    fullDetails:
      "Empowering women with sustainable livelihoods is at the core of our mission. This full-day workshop in Bhubaneswar covers commercial garment stitching, quality control, raw material sourcing, and UPI digital payments so women-led self-help groups can scale their household incomes.",
    date: "2026-12-18",
    displayDate: "Dec 18, 2026",
    time: "9:00 AM – 4:00 PM",
    location: "Bhubaneswar",
    cityFilter: "Bhubaneswar",
    image: "/images/event-skill-workshop.jpg",
    galleryImages: ["/images/event-skill-workshop.jpg"],
    status: "upcoming",
    featured: false,
    impactStats: "120 Women Artisans",
    capacity: 150,
    registeredCount: 92,
  },
  {
    id: "evt-3",
    title: "Winter Relief & Blanket Distribution Drive",
    slug: "winter-relief-blanket-distribution-drive",
    description:
      "Distributing 1,000 heavy woolen blankets, winter shawls, and nutrition packets to elderly citizens and migrant families across Cuttack.",
    fullDetails:
      "As night temperatures drop across riverine settlements in Cuttack, our volunteer corps will distribute thermal blankets, children's sweaters, and dry ration kits across 14 wards and adjacent villages.",
    date: "2026-12-21",
    displayDate: "Dec 21, 2026",
    time: "9:00 AM – 4:00 PM",
    location: "Cuttack",
    cityFilter: "Cuttack",
    image: "/images/event-blanket-drive.jpg",
    galleryImages: ["/images/event-blanket-drive.jpg"],
    status: "upcoming",
    featured: false,
    impactStats: "1,000+ Blankets Distributed",
    capacity: 200,
    registeredCount: 118,
  },
  {
    id: "evt-4",
    title: "Youth Digital Literacy Camp",
    slug: "youth-digital-literacy-camp",
    description:
      "Interactive computer fundamentals, online safety, and career-readiness bootcamp for first-generation high school students in Ranchi.",
    fullDetails:
      "Our Ranchi digital literacy drive brings 40 laptops, offline educational modules, and volunteer tech mentors to train rural youth in spreadsheet basics, digital documentation, safe internet navigation, and scholarship applications.",
    date: "2026-12-28",
    displayDate: "Dec 28, 2026",
    time: "10:00 AM – 4:00 PM",
    location: "Ranchi",
    cityFilter: "Ranchi",
    image: "/images/blog-digital-classroom.jpg",
    galleryImages: ["/images/blog-digital-classroom.jpg"],
    status: "upcoming",
    featured: false,
    impactStats: "180 Students Enrolled",
    capacity: 180,
    registeredCount: 134,
  },
  {
    id: "evt-5",
    title: "Changemaker & Volunteer Virtual Orientation",
    slug: "changemaker-volunteer-virtual-orientation",
    description:
      "Monthly online onboarding session for new volunteers, donors, and campus ambassadors joining Anupama Foundation.",
    fullDetails:
      "Join our Program Director Priya Nair online to learn about upcoming grassroots drives, impact reporting standards, field safety protocols, and ways to lead fundraising or teaching fellowships remotely.",
    date: "2026-12-19",
    displayDate: "Dec 19, 2026",
    time: "5:00 PM – 6:30 PM",
    location: "Online",
    cityFilter: "Online",
    image: "/images/volunteer-group.jpg",
    galleryImages: ["/images/volunteer-group.jpg"],
    status: "upcoming",
    featured: false,
    impactStats: "Open Nationwide",
    capacity: 500,
    registeredCount: 210,
  },
  {
    id: "evt-6",
    title: "Mega Blood Donation Camp",
    slug: "mega-blood-donation-camp",
    description:
      "Organized with Red Cross Odisha and community hospitals to support thalassemia patients and emergency trauma care.",
    fullDetails:
      "Over 150 voluntary blood donors participated at our Bhubaneswar community center, collecting 158 units of blood—directly supporting up to 450 critical patients across district hospitals.",
    date: "2026-11-12",
    displayDate: "Nov 12, 2026",
    time: "8:30 AM – 3:00 PM",
    location: "Bhubaneswar",
    cityFilter: "Bhubaneswar",
    image: "/images/event-health-camp.jpg",
    galleryImages: [
      "/images/event-health-camp.jpg",
      "/images/volunteer-group.jpg",
      "/images/hero-community.jpg",
    ],
    status: "past",
    featured: false,
    impactStats: "150+ Donors • 3 Lives Saved per donor",
    capacity: 200,
    registeredCount: 158,
  },
  {
    id: "evt-7",
    title: "Flood Relief & Ration Distribution",
    slug: "flood-relief-ration-distribution",
    description:
      "Emergency dry ration kits, clean drinking water, and tarpaulin shelters delivered to flood-affected families.",
    fullDetails:
      "Responding within 24 hours of monsoon waterlogging in coastal blocks, our emergency relief teams reached 500+ households with 15-day family ration kits, ORS sachets, and hygiene packs.",
    date: "2026-10-18",
    displayDate: "Oct 18, 2026",
    time: "7:00 AM – 6:00 PM",
    location: "Cuttack",
    cityFilter: "Cuttack",
    image: "/images/event-blanket-drive.jpg",
    galleryImages: ["/images/event-blanket-drive.jpg"],
    status: "past",
    featured: false,
    impactStats: "500+ Families Assisted",
    capacity: 500,
    registeredCount: 500,
  },
  {
    id: "evt-8",
    title: "Free Pediatric Health Check-up",
    slug: "free-pediatric-health-checkup",
    description:
      "Comprehensive growth monitoring, anemia screening, and nutritional counseling for primary school children.",
    fullDetails:
      "Conducted across 6 rural primary schools with pediatric specialists, screening 250+ children and providing iron supplements, deworming support, and parent nutrition workshops.",
    date: "2026-09-24",
    displayDate: "Sep 24, 2026",
    time: "9:30 AM – 3:30 PM",
    location: "Khordha, Odisha",
    cityFilter: "Bhubaneswar",
    image: "/images/hero-classroom.jpg",
    galleryImages: ["/images/hero-classroom.jpg"],
    status: "past",
    featured: false,
    impactStats: "250+ Children Screened",
    capacity: 300,
    registeredCount: 254,
  },
];

export const INITIAL_BLOGS: BlogItem[] = [
  {
    id: "blog-1",
    title: "How Digital Classrooms Are Transforming Rural Odisha",
    slug: "how-digital-classrooms-are-transforming-rural-odisha",
    excerpt:
      "Technology bridges learning gaps in rural schools, empowering first-generation learners with interactive STEM lessons and multilingual tablets.",
    content: `Across 45 government and community schools in rural Odisha, the sound of curiosity now echoes louder than ever. Through Anupama Foundation's Rural Digital Classrooms initiative, solar-backed smartboards and pre-loaded bilingual tablets are turning traditional rote memorization into joyful visual discovery.

Six months ago, Class 7 students in Khordha struggled with geometry and basic English comprehension due to textbook shortages and limited teacher bandwidth. After introducing interactive Odia-English digital modules and training local educators in blended pedagogy, average attendance rose by 34% and math assessment scores climbed by 41%.

"When children can see how a river ecosystem works or practice fractions through interactive puzzles, learning stops feeling intimidating," shares Priya Nair, Director of Programs. Every classroom hub is supported by a local Youth Digital Fellow who conducts remedial sessions twice a week.

With CSR partners and individual Changemaker members, we aim to equip 25 additional village schools before the next academic year begins.`,
    category: "Education",
    tags: ["Odisha", "Youth", "Empowerment"],
    author: "Priya Nair",
    authorRole: "Director of Programs",
    publishedAt: "Dec 02, 2026",
    image: "/images/blog-digital-classroom.jpg",
    featured: true,
    status: "published",
    readTime: "5 min read",
  },
  {
    id: "blog-2",
    title: "Empowering Women through Micro-entrepreneurship",
    slug: "empowering-women-through-micro-entrepreneurship",
    excerpt:
      "How community tailoring hubs and interest-free livelihood toolkits are enabling rural women in Cuttack to earn steady household incomes.",
    content: `Financial independence transforms not just one woman's life, but an entire household's trajectory. In our Cuttack and Puri Women's Skill Hubs, cohorts of 30 women complete a structured 12-week tailoring, embroidery, and business accounting program.

Upon graduation, each participant receives access to shared commercial sewing machines and cooperative orders for school uniforms and eco-friendly cloth bags. Over 420 women have started independent micro-enterprises since 2023, collectively generating sustainable monthly earnings that fund their daughters' higher education.`,
    category: "Women Empowerment",
    tags: ["Empowerment", "Odisha", "Volunteers"],
    author: "Anupama Devi",
    authorRole: "Founder & Chairperson",
    publishedAt: "Nov 28, 2026",
    image: "/images/event-skill-workshop.jpg",
    featured: false,
    status: "published",
    readTime: "4 min read",
  },
  {
    id: "blog-3",
    title: "Bringing Hope: Mobile Health Clinics in Remote Villages",
    slug: "bringing-hope-mobile-health-clinics-in-remote-villages",
    excerpt:
      "Delivering primary consultations, maternal diagnostics, and essential medicines directly to underserved tribal and forest-fringe hamlets.",
    content: `For families living 30 kilometers from the nearest primary health center, a routine fever or pregnancy checkup often meant losing a full day's wage. Our Mobile Health Clinics travel on fixed weekly routes across Sundargarh, Khordha, and Ranchi districts.

Staffed with a qualified physician, nurse, and lab technician, each van carries diagnostic kits for hemoglobin, blood sugar, malaria, and antenatal care—treating more than 1,800 patients every month free of cost.`,
    category: "Healthcare",
    tags: ["Health", "Odisha", "Donate"],
    author: "Dr. Rajesh Mohanty",
    authorRole: "Executive Director",
    publishedAt: "Nov 20, 2026",
    image: "/images/event-health-camp.jpg",
    featured: false,
    status: "published",
    readTime: "4 min read",
  },
  {
    id: "blog-4",
    title: "Why Nutrition Matters: Our Child Wellness Drive",
    slug: "why-nutrition-matters-our-child-wellness-drive",
    excerpt:
      "Combining fortified hot mid-day meals with quarterly growth tracking to eliminate childhood malnutrition across 28 rural anganwadis.",
    content: `A hungry child cannot concentrate in class. Our Nourish a Child wellness program works hand-in-hand with village mothers and school kitchens to serve locally sourced, protein-rich meals fortified with leafy greens, lentils, and seasonal fruits.

Quarterly anthropometric tracking has helped bring 78% of previously underweight children back into healthy growth percentiles within nine months.`,
    category: "Child Nutrition",
    tags: ["Health", "Youth", "Donate"],
    author: "Dr. Rajesh Mohanty",
    authorRole: "Executive Director",
    publishedAt: "Nov 15, 2026",
    image: "/images/hero-community.jpg",
    featured: false,
    status: "published",
    readTime: "3 min read",
  },
  {
    id: "blog-5",
    title: "The Journey of Learning: Supporting First-Generation Students",
    slug: "journey-of-learning-supporting-first-generation-students",
    excerpt:
      "Evening mentorship centers and back-to-school kits are keeping adolescent girls enrolled through secondary board examinations.",
    content: `When parents work long agricultural shifts, first-generation students rarely have quiet spaces or academic support at home. Our community learning centers open every afternoon from 4 PM to 7 PM with solar lamps, reference libraries, and college-graduate mentors.

Last academic cycle, 96% of girls enrolled in our mentorship cohort successfully passed their Class 10 board exams, with 42 securing state merit scholarships.`,
    category: "Education",
    tags: ["Youth", "Odisha", "Empowerment"],
    author: "Priya Nair",
    authorRole: "Director of Programs",
    publishedAt: "Nov 08, 2026",
    image: "/images/hero-classroom.jpg",
    featured: false,
    status: "published",
    readTime: "5 min read",
  },
  {
    id: "blog-6",
    title: "Community Volunteers Leading Flood Relief Efforts",
    slug: "community-volunteers-leading-flood-relief-efforts",
    excerpt:
      "How trained local youth responders mobilized emergency ration kits and clean water filtration within 18 hours of heavy coastal rainfall.",
    content: `Disaster resilience starts with local preparedness. During October's heavy rains along the Mahanadi delta, 65 trained Anupama Foundation volunteers coordinated boat-based ration drops, solar lantern distribution, and temporary medical camps for 500+ displaced families.`,
    category: "Field Stories",
    tags: ["Volunteers", "Odisha", "Donate"],
    author: "Priya Nair",
    authorRole: "Director of Programs",
    publishedAt: "Oct 26, 2026",
    image: "/images/volunteer-group.jpg",
    featured: false,
    status: "published",
    readTime: "4 min read",
  },
  {
    id: "blog-7",
    title: "New Learning Centers Open Across Tribal Clusters",
    slug: "new-learning-centers-open-across-tribal-clusters",
    excerpt:
      "Three newly inaugurated community study hubs bring foundational literacy and science kits to remote Ranchi villages.",
    content: `Equipped with multilingual storybooks, hands-on science experiment boxes, and community-appointed teachers, our three new centers serve 240 children who previously walked over 5 kilometers to attend remedial classes.`,
    category: "Education",
    tags: ["Youth", "Empowerment"],
    author: "Anupama Devi",
    authorRole: "Founder & Chairperson",
    publishedAt: "Oct 14, 2026",
    image: "/images/blog-digital-classroom.jpg",
    featured: false,
    status: "published",
    readTime: "3 min read",
  },
  {
    id: "blog-8",
    title: "Clean Water Filters Bring Relief to 14 Villages",
    slug: "clean-water-filters-bring-relief-to-14-villages",
    excerpt:
      "Community-managed bio-sand filtration units reduce waterborne illnesses by 68% in monsoon-prone settlements.",
    content: `Access to safe drinking water is the single fastest lever for preventive rural healthcare. Together with village water committees, we installed 14 community filtration stations managed entirely by local women stewards.`,
    category: "Healthcare",
    tags: ["Health", "Volunteers"],
    author: "Dr. Rajesh Mohanty",
    authorRole: "Executive Director",
    publishedAt: "Oct 02, 2026",
    image: "/images/hero-membership.jpg",
    featured: false,
    status: "published",
    readTime: "4 min read",
  },
];

export const INITIAL_CAMPAIGNS: CampaignItem[] = [
  {
    id: "camp-1",
    title: "Rural Digital Classrooms 2026",
    slug: "rural-digital-classrooms-2026",
    cause: "Education",
    shortDescription:
      "Provide solar-powered smartboards, bilingual tablets, and STEM mentorship to 25 underserved rural government schools.",
    fullDescription:
      "Every ₹10,000 funds interactive tablets and digital curriculum access for 5 rural students for an entire academic year, bridging the urban-rural technology divide.",
    targetAmount: 1000000,
    raisedAmount: 740000,
    image: "/images/blog-digital-classroom.jpg",
    featured: true,
    status: "active",
    location: "Odisha & Jharkhand",
    beneficiariesCount: "3,500+ Students",
  },
  {
    id: "camp-2",
    title: "Educate a Girl Child",
    slug: "educate-a-girl-child",
    cause: "Education",
    shortDescription:
      "Scholarships, school bags, bicycles, and after-school tutoring keeping adolescent girls in secondary school.",
    fullDescription:
      "Support girls from low-income rural families with full academic kits, tuition mentoring, and board exam preparation so financial barriers never force early dropout.",
    targetAmount: 500000,
    raisedAmount: 350000,
    image: "/images/hero-classroom.jpg",
    featured: false,
    status: "active",
    location: "Khordha & Puri",
    beneficiariesCount: "850+ Girls",
  },
  {
    id: "camp-3",
    title: "Mobile Health Clinics",
    slug: "mobile-health-clinics",
    cause: "Healthcare",
    shortDescription:
      "Equipped medical vans delivering doctor consultations, diagnostics, and free medicines to remote villages.",
    fullDescription:
      "Our mobile medical units bring essential primary care, eye screenings, and maternal wellness checkups straight to isolated hamlets every week.",
    targetAmount: 800000,
    raisedAmount: 480000,
    image: "/images/event-health-camp.jpg",
    featured: false,
    status: "active",
    location: "Sundargarh & Ranchi",
    beneficiariesCount: "12,000+ Patients",
  },
  {
    id: "camp-4",
    title: "Nourish a Child",
    slug: "nourish-a-child",
    cause: "Child Nutrition",
    shortDescription:
      "Daily hot nutritious meals and micronutrient supplements combating childhood stunting and anemia.",
    fullDescription:
      "Provide wholesome, freshly cooked meals and regular pediatric growth monitoring for children in rural primary schools and community centers.",
    targetAmount: 400000,
    raisedAmount: 290000,
    image: "/images/hero-community.jpg",
    featured: false,
    status: "active",
    location: "Rural Odisha",
    beneficiariesCount: "1,400+ Children",
  },
  {
    id: "camp-5",
    title: "Women Tailoring & Skill Hub",
    slug: "women-tailoring-and-skill-hub",
    cause: "Women Empowerment",
    shortDescription:
      "Vocational stitching machines, artisan training, and SHG market linkages for rural women.",
    fullDescription:
      "Equip women self-help groups with sewing machines, entrepreneurship workshops, and direct buyer linkages for steady financial dignity.",
    targetAmount: 600000,
    raisedAmount: 420000,
    image: "/images/event-skill-workshop.jpg",
    featured: false,
    status: "active",
    location: "Cuttack & Bhubaneswar",
    beneficiariesCount: "420+ Women",
  },
  {
    id: "camp-6",
    title: "Clean Drinking Water",
    slug: "clean-drinking-water",
    cause: "Healthcare",
    shortDescription:
      "Community water filtration stations providing safe potable water to flood-prone villages.",
    fullDescription:
      "Installing low-maintenance community water purification units managed by trained local women committees.",
    targetAmount: 750000,
    raisedAmount: 300000,
    image: "/images/hero-membership.jpg",
    featured: false,
    status: "active",
    location: "Coastal Odisha",
    beneficiariesCount: "6,000+ Villagers",
  },
  {
    id: "camp-7",
    title: "Winter Blanket Drive",
    slug: "winter-blanket-drive",
    cause: "Disaster Relief",
    shortDescription:
      "Warm woolen blankets and winter care kits for elderly citizens and vulnerable rural households.",
    fullDescription:
      "Help protect elderly villagers and daily-wage families from severe winter cold waves across eastern India.",
    targetAmount: 300000,
    raisedAmount: 210000,
    image: "/images/event-blanket-drive.jpg",
    featured: false,
    status: "active",
    location: "Cuttack & Ranchi",
    beneficiariesCount: "2,200+ Families",
  },
];

export const INITIAL_GALLERY: GalleryRecord[] = [
  {
    id: "gal-1",
    title: "Digital Learning Center – Odisha",
    type: "photo",
    category: "Education",
    album: "Digital Classrooms",
    location: "Khordha, Odisha",
    dateLabel: "May 18, 2026",
    mediaUrl: "/images/blog-digital-classroom.jpg",
    thumbnailUrl: "/images/blog-digital-classroom.jpg",
    duration: "",
    description:
      "Students in rural Odisha engaging with interactive bilingual tablets and smartboards at our community digital hub.",
    featured: true,
  },
  {
    id: "gal-2",
    title: "Mobile Medical Camp – Sundargarh",
    type: "photo",
    category: "Healthcare",
    album: "Health Outreach",
    location: "Sundargarh",
    dateLabel: "Oct 12, 2026",
    mediaUrl: "/images/event-health-camp.jpg",
    thumbnailUrl: "/images/event-health-camp.jpg",
    duration: "",
    description: "Free blood pressure, eye screening, and medical consultations for village elders.",
    featured: false,
  },
  {
    id: "gal-3",
    title: "Skill Training & Tailoring – Cuttack",
    type: "photo",
    category: "Women Empowerment",
    album: "Livelihood Hubs",
    location: "Cuttack",
    dateLabel: "Sep 18, 2026",
    mediaUrl: "/images/event-skill-workshop.jpg",
    thumbnailUrl: "/images/event-skill-workshop.jpg",
    duration: "",
    description: "Women artisans completing commercial garment tailoring training.",
    featured: false,
  },
  {
    id: "gal-4",
    title: "Nutrition & Child Welfare – Puri",
    type: "photo",
    category: "Community Events",
    album: "Nourish a Child",
    location: "Puri",
    dateLabel: "Aug 28, 2026",
    mediaUrl: "/images/hero-community.jpg",
    thumbnailUrl: "/images/hero-community.jpg",
    duration: "",
    description: "Community mothers and volunteers serving wholesome meals during our nutrition drive.",
    featured: false,
  },
  {
    id: "gal-5",
    title: "Volunteer Teaching Circle – Khordha",
    type: "photo",
    category: "Education",
    album: "Volunteer Fellowship",
    location: "Khordha",
    dateLabel: "Aug 15, 2026",
    mediaUrl: "/images/volunteer-group.jpg",
    thumbnailUrl: "/images/volunteer-group.jpg",
    duration: "",
    description: "Weekend volunteers leading outdoor storytelling and foundational math circles.",
    featured: false,
  },
  {
    id: "gal-6",
    title: "Winter Relief Distribution – Balasore",
    type: "photo",
    category: "Relief Drives",
    album: "Relief Drives",
    location: "Balasore",
    dateLabel: "Nov 22, 2026",
    mediaUrl: "/images/event-blanket-drive.jpg",
    thumbnailUrl: "/images/event-blanket-drive.jpg",
    duration: "",
    description: "Volunteers distributing warm woolen blankets to rural families.",
    featured: false,
  },
  {
    id: "gal-7",
    title: "Back-to-School Classroom Session",
    type: "photo",
    category: "Education",
    album: "Girl Child Education",
    location: "Bhubaneswar",
    dateLabel: "Nov 05, 2026",
    mediaUrl: "/images/hero-classroom.jpg",
    thumbnailUrl: "/images/hero-classroom.jpg",
    duration: "",
    description: "First-generation girl students attending morning classes with community educators.",
    featured: false,
  },
  {
    id: "gal-8",
    title: "Empowering Women in Rural Odisha",
    type: "video",
    category: "Women Empowerment",
    album: "Video Stories",
    location: "Cuttack, Odisha",
    dateLabel: "Nov 10, 2026",
    mediaUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    thumbnailUrl: "/images/event-skill-workshop.jpg",
    duration: "3:45",
    description: "Documentary short highlighting how SHG tailoring centers transformed 420 households.",
    featured: false,
  },
  {
    id: "gal-9",
    title: "A Day at our Mobile Health Clinic",
    type: "video",
    category: "Healthcare",
    album: "Video Stories",
    location: "Sundargarh, Odisha",
    dateLabel: "Oct 24, 2026",
    mediaUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    thumbnailUrl: "/images/event-health-camp.jpg",
    duration: "4:12",
    description: "Follow Dr. Rajesh Mohanty and our medical team across four remote villages.",
    featured: false,
  },
  {
    id: "gal-10",
    title: "Building Dreams: Digital Classrooms",
    type: "video",
    category: "Education",
    album: "Video Stories",
    location: "Khordha, Odisha",
    dateLabel: "Oct 02, 2026",
    mediaUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    thumbnailUrl: "/images/blog-digital-classroom.jpg",
    duration: "3:20",
    description: "Inside our solar-powered rural digital classrooms empowering 3,500+ students.",
    featured: false,
  },
];

export const INITIAL_MEMBERSHIPS: MembershipRecord[] = [
  {
    id: "mem-1",
    memberId: "AF-MEM-2026-1042",
    planId: "changemaker",
    planName: "Changemaker Member",
    billingCycle: "monthly",
    amount: 500,
    fullName: "Rahul Sharma",
    email: "rahul.sharma@example.com",
    mobile: "+91 98201 55412",
    city: "Bhubaneswar",
    panNumber: "ABCPS1234K",
    paymentMethod: "upi",
    paymentStatus: "paid",
    membershipStatus: "active",
    razorpayOrderId: "order_seeded_1042",
    razorpayPaymentId: "pay_seeded_1042",
    certificateCode: "CERT-AF-2026-1042",
    createdAt: "2026-08-15T10:30:00Z",
  },
  {
    id: "mem-2",
    memberId: "AF-MEM-2026-1089",
    planId: "patron",
    planName: "Patron Member",
    billingCycle: "annual",
    amount: 24000,
    fullName: "Meera Krishnan",
    email: "meera.k@example.com",
    mobile: "+91 98112 44098",
    city: "Bengaluru",
    panNumber: "BGHPM4412L",
    paymentMethod: "card",
    paymentStatus: "paid",
    membershipStatus: "active",
    razorpayOrderId: "order_seeded_1089",
    razorpayPaymentId: "pay_seeded_1089",
    certificateCode: "CERT-AF-2026-1089",
    createdAt: "2026-09-10T14:15:00Z",
  },
  {
    id: "mem-3",
    memberId: "AF-MEM-2026-1124",
    planId: "free",
    planName: "Community Supporter",
    billingCycle: "monthly",
    amount: 0,
    fullName: "Sandeep Patnaik",
    email: "sandeep.p@example.com",
    mobile: "+91 94370 11223",
    city: "Cuttack",
    panNumber: "",
    paymentMethod: "free",
    paymentStatus: "free",
    membershipStatus: "active",
    razorpayOrderId: "",
    razorpayPaymentId: "",
    certificateCode: "CERT-AF-2026-1124",
    createdAt: "2026-11-02T09:00:00Z",
  },
];

export const INITIAL_DONATIONS: DonationRecord[] = [
  {
    id: "don-1",
    receiptId: "#AF-80G-2041",
    donorName: "Rahul Sharma",
    email: "rahul.sharma@example.com",
    mobile: "+91 98201 55412",
    panNumber: "ABCPS1234K",
    city: "Bhubaneswar",
    campaignSlug: "educate-a-girl-child",
    campaignTitle: "Educate a Girl Child",
    amount: 2000,
    frequency: "monthly",
    anonymous: false,
    tributeNote: "",
    paymentMethod: "upi",
    paymentStatus: "paid",
    razorpayOrderId: "order_don_2041",
    razorpayPaymentId: "pay_don_2041",
    createdAt: "2026-11-20T11:20:00Z",
  },
  {
    id: "don-2",
    receiptId: "#AF-80G-2038",
    donorName: "Rajesh Kumar",
    email: "rajesh.kumar@example.com",
    mobile: "+91 99100 88211",
    panNumber: "CKLPK8812R",
    city: "New Delhi",
    campaignSlug: "educate-a-girl-child",
    campaignTitle: "Educate a Girl Child",
    amount: 25000,
    frequency: "one-time",
    anonymous: false,
    tributeNote: "",
    paymentMethod: "upi",
    paymentStatus: "paid",
    razorpayOrderId: "order_don_2038",
    razorpayPaymentId: "pay_don_2038",
    createdAt: "2026-11-18T16:40:00Z",
  },
  {
    id: "don-3",
    receiptId: "#AF-80G-1988",
    donorName: "Rahul Sharma",
    email: "rahul.sharma@example.com",
    mobile: "+91 98201 55412",
    panNumber: "ABCPS1234K",
    city: "Bhubaneswar",
    campaignSlug: "educate-a-girl-child",
    campaignTitle: "Educate a Girl Child",
    amount: 2000,
    frequency: "monthly",
    anonymous: false,
    tributeNote: "",
    paymentMethod: "upi",
    paymentStatus: "paid",
    razorpayOrderId: "order_don_1988",
    razorpayPaymentId: "pay_don_1988",
    createdAt: "2026-10-20T11:20:00Z",
  },
  {
    id: "don-4",
    receiptId: "#AF-80G-1854",
    donorName: "Rahul Sharma",
    email: "rahul.sharma@example.com",
    mobile: "+91 98201 55412",
    panNumber: "ABCPS1234K",
    city: "Bhubaneswar",
    campaignSlug: "nourish-a-child",
    campaignTitle: "Nourish a Child",
    amount: 5000,
    frequency: "one-time",
    anonymous: false,
    tributeNote: "In honour of Diwali",
    paymentMethod: "card",
    paymentStatus: "paid",
    razorpayOrderId: "order_don_1854",
    razorpayPaymentId: "pay_don_1854",
    createdAt: "2026-09-24T10:15:00Z",
  },
];

export const INITIAL_VOLUNTEERS: VolunteerRecord[] = [
  {
    id: "vol-1",
    fullName: "Priya Das",
    email: "priya.das@example.com",
    phone: "+91 94381 22019",
    city: "Bhubaneswar",
    opportunity: "Rural Teaching Fellow",
    availability: "Weekends",
    skills: "Mathematics, Odia & English storytelling",
    status: "active",
    createdAt: "2026-11-28T09:30:00Z",
  },
  {
    id: "vol-2",
    fullName: "Arjun Verma",
    email: "arjun.v@example.com",
    phone: "+91 97774 33102",
    city: "Cuttack",
    opportunity: "Health Camp Coordinator",
    availability: "Flexible",
    skills: "First-aid logistics, patient crowd management",
    status: "approved",
    createdAt: "2026-12-01T14:00:00Z",
  },
  {
    id: "vol-3",
    fullName: "Sneha Roy",
    email: "sneha.roy@example.com",
    phone: "+91 98301 77621",
    city: "Ranchi",
    opportunity: "Digital & Outreach Volunteer",
    availability: "4 hrs/week",
    skills: "Content writing, photography, social media",
    status: "pending",
    createdAt: "2026-12-04T17:10:00Z",
  },
];

export const INITIAL_TRANSACTIONS: PaymentTransactionRecord[] = [
  {
    id: "txn-1",
    txnRef: "TXN-9082",
    purpose: "donation",
    relatedId: "#AF-80G-2038",
    payerName: "Rajesh Kumar",
    payerEmail: "rajesh.kumar@example.com",
    amount: 25000,
    currency: "INR",
    method: "UPI",
    razorpayOrderId: "order_don_2038",
    razorpayPaymentId: "pay_don_2038",
    status: "captured",
    verified: true,
    createdAt: "2026-11-18T16:40:00Z",
  },
  {
    id: "txn-2",
    txnRef: "TXN-9081",
    purpose: "donation",
    relatedId: "#AF-80G-2041",
    payerName: "Rahul Sharma",
    payerEmail: "rahul.sharma@example.com",
    amount: 2000,
    currency: "INR",
    method: "UPI",
    razorpayOrderId: "order_don_2041",
    razorpayPaymentId: "pay_don_2041",
    status: "captured",
    verified: true,
    createdAt: "2026-11-20T11:20:00Z",
  },
  {
    id: "txn-3",
    txnRef: "TXN-9080",
    purpose: "membership",
    relatedId: "AF-MEM-2026-1089",
    payerName: "Meera Krishnan",
    payerEmail: "meera.k@example.com",
    amount: 24000,
    currency: "INR",
    method: "Card",
    razorpayOrderId: "order_seeded_1089",
    razorpayPaymentId: "pay_seeded_1089",
    status: "captured",
    verified: true,
    createdAt: "2026-09-10T14:15:00Z",
  },
];

export const INITIAL_SETTINGS: WebsiteSettingsData = {
  phone: "+91 99375 00564",
  email: "info@anupamafoundations.com",
  address: "ANUPAMA FOUNDATION, Pipili, Siriapur, Block Chaka, Pipili, Puri - 752104, Odisha",
  taxExemptionBadge: "80G Tax Exempt",
  registrationNumber: "10672629",
  twelveABNumber: "22936239",
  eightyGNumber: "10225326",
  csr1Number: "GG23628",
  darpanId: "OR/2020/0259523",
  livesImpacted: "50,000+",
  villagesReached: "120+",
  activeProjects: "45+",
  fundsToPrograms: "92%",
};
