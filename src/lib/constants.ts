/**
 * VLOCK STUDIO by RC — global site configuration.
 * Address / maps are the OFFICIAL registered details and must not be changed.
 */

export const SITE = {
  name: "VLOCK STUDIO",
  byline: "by RC",
  fullName: "VLOCK STUDIO by RC",
  tagline: "Architecture • Interiors • Construction",
  heroLine: "Transforming spaces through architecture, interiors and turnkey execution.",
  description:
    "VLOCK STUDIO by RC is a premium architecture, interior design and turnkey construction studio in Ahmedabad, India. Luxury residential, commercial and hospitality design, delivered end to end.",
} as const;

export const ADDRESS = {
  building: "Roseville Sky",
  line1: "511, Nikol - Naroda Rd",
  line2: "opp. Pushkar Icon, New Naroda, Nikol",
  city: "Ahmedabad",
  region: "Gujarat 382350",
  country: "India",
  asString:
    "Roseville Sky, 511, Nikol - Naroda Rd, opp. Pushkar Icon, New Naroda, Nikol, Ahmedabad, Gujarat 382350, India",
} as const;

export const MAPS = {
  /** Official Google Maps destination for the Ahmedabad studio. */
  url: "https://maps.app.goo.gl/J57NjhC2WA5532ho9",
  embed: "https://www.google.com/maps?q=Roseville%20Sky%2C%20511%2C%20Nikol%20-%20Naroda%20Rd%2C%20New%20Naroda%2C%20Nikol%2C%20Ahmedabad%2C%20Gujarat%20382350&output=embed",
} as const;

/**
 * Official studio contact details — provided by the studio owner.
 */
export const CONTACT = {
  emails: ["info@vlockstudio.com", "rc@vlockstudio.com"],
  people: [
    { name: "Rajdeep Chauhan", phone: "+91 97251 11472" },
    { name: "Dipali Chauhan", phone: "+91 97251 11472" },
  ],
  hours: process.env.NEXT_PUBLIC_BUSINESS_HOURS || "",
} as const;

/* Legacy aliases (kept for backwards compatibility with env-driven display) */
export const CONTACT_EMAIL = CONTACT.emails[0];
export const CONTACT_PHONE = CONTACT.people[0].phone;

export const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Projects", href: "/projects" },
  { label: "Services", href: "/services" },
  { label: "Materials", href: "/materials" },
  { label: "About", href: "/about" },
  { label: "Journal", href: "/journal" },
  { label: "Contact", href: "/contact" },
] as const;

export const INQUIRY_STATUSES = [
  "NEW",
  "CONTACTED",
  "QUALIFIED",
  "PROPOSAL",
  "NEGOTIATION",
  "WON",
  "LOST",
] as const;

export const APPOINTMENT_STATUSES = [
  "PENDING",
  "CONFIRMED",
  "COMPLETED",
  "CANCELLED",
  "RESCHEDULED",
] as const;

export const MILESTONE_STATUSES = ["PENDING", "IN_PROGRESS", "COMPLETED"] as const;

export const DOCUMENT_CATEGORIES = [
  "CONTRACT",
  "QUOTATION",
  "FLOOR_PLAN",
  "DESIGN",
  "3D",
  "INVOICE",
  "REPORT",
  "OTHER",
] as const;

export const INVOICE_STATUSES = [
  "DRAFT",
  "SENT",
  "PARTIALLY_PAID",
  "PAID",
  "OVERDUE",
  "CANCELLED",
] as const;

export const PROJECT_STATUSES = ["CONCEPT", "DESIGN", "APPROVED", "CONSTRUCTION", "FINISHING", "HANDED_OVER"] as const;

export const ROLES = ["SUPER_ADMIN", "ADMIN", "DESIGNER", "PROJECT_MANAGER", "CLIENT"] as const;

export type Role = (typeof ROLES)[number];
