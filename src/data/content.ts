import { IMAGES } from "./projects";
import type { FAQ, NearbyPlace, UpfrontCostItem, WhatsAppContext } from "./types";

const WT = "wellington-garden-terrace";
const WG = "wellington-garden-homes";
const AP = "airria-plus";
const AP_SRC = "Airria Plus brochure";
const AP_PRICE = "Phase 3 price list, 07/09/2026";
const KE = "kindle-estate";
const KE_SRC = "kindle-estate.com.my";
const KE_PERMIT = "kindle-estate.com.my, permit details";

export const faqs: FAQ[] = [
  // Wellington Garden: Terrace Homes
  { projectSlug: WT, sortOrder: 1, source: "Developer digital brochure", question: "What is the land tenure?", answer: "Leasehold, 99 years, expiring 16/06/2121." },
  { projectSlug: WT, sortOrder: 2, source: "Developer digital brochure", question: "When is the expected completion?", answer: "The brochure states an expected completion date of November 2026. Please confirm the latest construction and handover status with the consultant." },
  { projectSlug: WT, sortOrder: 3, source: "Developer digital brochure", question: "Who is the developer?", answer: "Paragon Pinnacle Sdn. Bhd. (1098122-T), an EcoWorld company. Developer licence 14505/09-2028/1134(R)." },
  { projectSlug: WT, sortOrder: 4, source: "Developer digital brochure", question: "How many units and what sizes are available?", answer: "305 units in total across phases P2F-2 (160 units) and P2F-4 (145 units), Types T1 to T5, with built up sizes from 1,469 to 1,694 sq ft. Current availability must be confirmed with the consultant." },
  { projectSlug: WT, sortOrder: 5, source: "EcoWorld promotion, Dec 2026", question: "What is the current promotion package?", answer: "For December 2026, homes start from about RM580k with rebates of up to RM50k. Intermediate lots: Bumiputera 15% + RM20,000, non-Bumiputera 10% + RM20,000. Corner and end lots: Bumiputera 12%, non-Bumiputera 9%, with instalment assistance (RM24,000 to RM45,000) and a RM4,200 maintenance fee. Selected rows: Bumiputera 15% + RM50,000, non-Bumiputera 10% + RM50,000. Ask the consultant which package fits the unit you like." },
  { projectSlug: WT, sortOrder: 6, source: "Developer digital brochure", question: "Where is the sales gallery?", answer: "EcoWorld Gallery @ Eco Grandeur, Lot 6232, Persiaran Mokhtar Dahari, 42300 Bandar Puncak Alam, Selangor. Open Mon to Fri 9am to 6pm, weekends and public holidays 10am to 6pm. Waze: Eco Grandeur Sales Gallery." },

  // Wellington Garden: Garden Homes
  { projectSlug: WG, sortOrder: 1, source: "Developer brochure", question: "What is the land tenure?", answer: "The brochure states 99 years, expiring 16/06/2121." },
  { projectSlug: WG, sortOrder: 2, source: "Developer brochure", question: "When is the expected completion?", answer: "The brochure states an expected completion date of November 2026. Please confirm the latest construction and handover status with the consultant." },
  { projectSlug: WG, sortOrder: 3, source: "Developer brochure", question: "How many bedrooms do the Garden Homes have?", answer: "All four types (G1 to G4) have four bedrooms and three bathrooms, with built up sizes from 1,651 to 1,700 sq ft." },
  { projectSlug: WG, sortOrder: 4, source: "Developer brochure", question: "How many units are there?", answer: "300 units in total: P2F-1 (174 units) and P2F-3 (126 units). Current availability must be confirmed with the consultant." },
  { projectSlug: WG, sortOrder: 5, source: "EcoWorld promotion, Dec 2026", question: "What is the current promotion package?", answer: "For December 2026, homes start from about RM680k with rebates of up to RM90k. Package: Bumiputera 15% + RM45,000 + free MOT or RM20,000; non-Bumiputera 10% + RM45,000 + free MOT or RM20,000. Selected rows are open on a first come, first served basis for buyers ready to sign the SPA (loan approved or cash)." },
  { projectSlug: WG, sortOrder: 6, source: "Developer brochure", question: "What facilities are shown in the brochure?", answer: "The brochure features the Grand Entrance, Wellington Place, the Stargazer's Gazebo and a Pocket Garden. Ask the consultant for the full facility list." },

  // Airria Plus, Kundang
  { projectSlug: AP, sortOrder: 1, source: AP_SRC, question: "Where is Airria Plus and who is the developer?", answer: "Airria Plus is a 59 acre residential development in Kundang, Selangor, by Adenland (Kundang) Sdn Bhd (970958-D). It is reached via the LATAR Expressway, the Guthrie Corridor Expressway and the North South Expressway." },
  { projectSlug: AP, sortOrder: 2, source: AP_PRICE, question: "How much are the Phase 3 homes?", answer: "Net selling prices in the Phase 3 price list run from RM672,100 (Type A intermediate) to RM1,074,200 (Type D corner), across 156 lots in Blocks 24, 25, 31 to 35 and 37 to 43. Prices and availability change, so confirm the unit with the consultant." },
  { projectSlug: AP, sortOrder: 3, source: AP_PRICE, question: "How does the Bumiputera discount work?", answer: "71 of the 156 Phase 3 lots are Bumiputera lots. They are listed with a gross SPA price and a 7% Bumiputera discount; the net price is what is shown on this page. For example, a Type A intermediate Bumiputera lot is RM722,688 gross, less RM50,588, which is RM672,100 net. The other lots carry no discount." },
  { projectSlug: AP, sortOrder: 4, source: AP_SRC, question: "Which home types are there?", answer: "All are double storey terrace homes with four bedrooms and three bathrooms. Type A is 20' x 65' (2,046 to 2,094 sq ft), Type B is 20' x 68' (2,165 to 2,213 sq ft), Type C is a 22' x 65' corner (2,308 sq ft) and Type D is 22' x 68' corner or end lot (2,443 sq ft). Every layout has a ground floor bedroom and a first floor study area." },
  { projectSlug: AP, sortOrder: 5, source: AP_SRC, question: "What facilities are planned?", answer: "A clubhouse with a badminton court, gymnasium, café, kindergarten, surau and management office, beside a 7 acre central lake park with a 25m lap pool, wading pool, BBQ pit, two kids playgrounds, two outdoor gyms, a viewing deck, amphitheatre, tree house, jungle trail, a 1km jogging and cycling track, a community spice garden, sunken lounge, multi purpose sport court, garden park and a guard house." },
  { projectSlug: AP, sortOrder: 6, source: "Brochure and price list", question: "What is the land tenure and expected completion?", answer: "Neither is stated in the brochure or the price list. Ask Aqil for the tenure, the developer licence, the advertising permit and the expected completion date before you book." },
  // Kindle Estate, Rawang
  { projectSlug: KE, sortOrder: 1, source: KE_PERMIT, question: "Who is the developer?", answer: "Maha Harapan Sdn Bhd (201401023489 / 1099576-T), a wholly owned subsidiary of Y&G Corporation Bhd. Developer's licence 30752/04-2029/0094(A), advertisement and sales permit 30752-1/02-2029/0157(N)-(S)." },
  { projectSlug: KE, sortOrder: 2, source: KE_SRC, question: "What is a lower unit and an upper unit?", answer: "Each two storey townhouse block holds two separate homes, each with its own private entrance. The lower unit is on the ground floor with a terrace or private garden and direct access to the linear park. The upper unit is on the first floor with its own staircase and a multi-purpose rooftop deck. Type E is a full double storey home." },
  { projectSlug: KE, sortOrder: 3, source: KE_PERMIT, question: "How much are the homes?", answer: "The permit details list selling prices from RM435,680 to RM458,080 for Type C, RM525,280 to RM547,680 for Type B1, RM547,680 to RM631,680 for Types A1 to A6, RM558,000 to RM581,280 for Types B3, B4 and B6, RM547,680 to RM570,080 for Types B2 and D, and RM603,680 to RM626,080 for Type E. Ask Aqil for the current unit price and any packages." },
  { projectSlug: KE, sortOrder: 4, source: KE_PERMIT, question: "What sizes and how many units are there?", answer: "396 units in total. Built up areas are 1,101 sq ft (Types A1 to A6, 174 units), 1,134 sq ft (Type B1, 138 units), 1,220 sq ft (Type B2, 20 units), 1,225 sq ft (Types B3, B4 and B6, 16 units), 886 sq ft (Type C, 12 units), 1,223 sq ft (Type D, 18 units) and 1,260 sq ft (Type E, 18 units), on 24' x 90', 24' x 76' and 32' x 76' lots." },
  { projectSlug: KE, sortOrder: 5, source: KE_PERMIT, question: "What is the land tenure and expected completion?", answer: "Leasehold, 99 years, expiring 24 November 2093. Expected completion is 48 months, March 2030. The land is encumbered to Alliance Bank Malaysia Berhad and the approving authority is Majlis Perbandaran Selayang." },
  { projectSlug: KE, sortOrder: 6, source: KE_SRC, question: "Is it gated and guarded, and what makes it green?", answer: "Yes, fully gated and guarded with 24/7 surveillance. Homes face only north or south, use courtyards for daylight and ventilation, rockwool roof insulation, low VOC paint and green concrete, and the project has a provisional GreenRE Bronze certification." },
];

const highways = (slug: string, source: string): NearbyPlace[] =>
  ["LATAR Highway", "Guthrie Corridor Expressway (GCE)", "DASH Highway"].map((name, i) => ({
    projectSlug: slug,
    name,
    category: "Highway",
    distanceKm: null,
    travelTimeMin: null,
    source,
    sortOrder: i + 1,
  }));

export const nearbyPlaces: NearbyPlace[] = [
  ...highways(WT, "Developer digital brochure (no distance stated)"),
  ...highways(WG, "Developer brochure (no distance stated)"),
  ...([
    ["North South Expressway", "Highway"],
    ["Guthrie Corridor Expressway", "Highway"],
    ["LATAR Expressway", "Highway"],
    ["AEON Rawang", "Shopping"],
    ["Mydin Rawang", "Shopping"],
    ["Tesco Rawang", "Shopping"],
    ["Sungai Buloh Hospital", "Healthcare"],
    ["KPJ Rawang Specialist Hospital", "Healthcare"],
    ["Selgate Rawang Hospital", "Healthcare"],
    ["SJK (C) Kundang", "School"],
    ["SK Seri Kundang", "School"],
    ["SJK (C) Kuang", "School"],
    ["SMK Taman Desa", "School"],
    ["SMK Taman Desa 2", "School"],
  ] as const).map(([name, category], i): NearbyPlace => ({
    projectSlug: AP,
    name,
    category,
    distanceKm: null,
    travelTimeMin: null,
    source: "Airria Plus brochure, location map (no distance stated)",
    sortOrder: i + 1,
  })),
  ...([
    ["North South Expressway", "Highway", null],
    ["LATAR Expressway", "Highway", null],
    ["Guthrie Corridor Expressway", "Highway", null],
    ["Tasik Puteri Golf & Country Club", "Leisure", 5],
    ["AEON Rawang", "Shopping", 6],
    ["Anggun City", "Shopping", 6],
    ["Jaya Grocer (upcoming, Emerald Central)", "Shopping", 7],
    ["NSK Rawang", "Shopping", 8],
    ["Kundang Lakes Country Club", "Leisure", 8],
    ["SK Taman Desa", "School", 5],
    ["SMK Taman Desa 1 & 2", "School", 5],
    ["SMK Bandar Tasik Puteri", "School", 5],
    ["SJK (C) Kundang", "School", 6],
    ["Straits International School", "School", 6],
    ["Selgate Hospital (future)", "Healthcare", 5],
    ["KPJ Rawang", "Healthcare", 11],
    ["Hospital Sungai Buloh", "Healthcare", 20],
    ["Templer Park", "Leisure", 16],
  ] as const).map(([name, category, km], i): NearbyPlace => ({
    projectSlug: KE,
    name,
    category,
    distanceKm: km,
    travelTimeMin: null,
    source: "kindle-estate.com.my, location list (distances by the developer)",
    sortOrder: i + 1,
  })),
];

export const site = {
  brandName: "PROPERTY CONCIERGE",
  brandSignature: "by aqilgotkeys",
  consultantName: "Aqil Hazim",
  consultantTitle: "Property Consultant",
  consultantPortrait: IMAGES.portrait,
  /** About page portrait: owner-supplied photo at a gated community entrance, cropped 4:5 (served from /public) */
  aboutPortrait: "/about/aqil-profile.webp",
  /** The same photo split for the About page's spatial effect: the scene with Aqil removed, and Aqil cut out (transparent) */
  aboutPortraitLayers: { background: "/about/aqil-profile-bg.webp", subject: "/about/aqil-profile-fg.webp" },
  /** Home page "Your consultant" panel: same photo as the About page (4:5) */
  consultantFeature: "/about/aqil-profile.webp",
  /** Round avatar (About page consultant card): face crop of the seated portrait */
  consultantAvatar: IMAGES.portraitSeatedFace,
  /** Owner to supply a verified biography. Leave empty rather than inventing one. */
  consultantBio: "",
  serviceApproach:
    "Personal guidance from your first enquiry to key collection, helping you make the right property decision, navigate the buying process and receive your keys.",
  serviceAreas: ["Bandar Puncak Alam", "Selangor"],
  whatsappNumber: "601155523371",
  /** MEAS Standard 6: firm name, firm E number, office telephone, REN name and number. Fill these in from
   * the REN tag and the agency's licence; every line shows in the footer once it is set. Never guess them. */
  agencyName: null as string | null,
  agencyRegistration: null as string | null,
  agencyPhone: null as string | null,
  renRegistration: null as string | null,
  contactEmail: null as string | null,
  /** Official aqilgotkeys accounts, in display order. A null link stays hidden everywhere (About, footer, JSON-LD sameAs). */
  social: {
    tiktok: "https://www.tiktok.com/@aqilgotkeys",
    threads: "https://www.threads.com/@aqilgotkeys",
    instagram: "https://www.instagram.com/aqilgotkeys/",
    facebook: "https://www.facebook.com/titi.tartar.5817",
  } as Record<"tiktok" | "threads" | "instagram" | "facebook", string | null>,
  consentText:
    "I agree that Aqil Hazim may contact me about this enquiry and process the details I have provided for that purpose.",
  consentVersion: "v0.1 draft",
  /** Owner to supply PDPA compliant wording. */
  privacyNotice: "",
  calculator: {
    defaultInterestRate: 4.0,
    defaultMarginOfFinance: 90,
    defaultTenureYears: 35,
    assumptionsLastReviewed: "2026-11-23",
    disclaimer:
      "All calculations are estimates for planning purposes only. They are not a bank quotation, financing approval or legal advice.",
  },
  upfrontCostItems: [
    { name: "Down payment", basis: "percent_of_price", value: 10, isVerified: false, note: "Depends on margin of finance chosen" },
    { name: "SPA legal fees", basis: "fixed", value: 0, isVerified: false, note: "Not configured. Confirm with your lawyer or the developer package" },
    { name: "Loan agreement legal fees", basis: "fixed", value: 0, isVerified: false, note: "Not configured. Confirm with your lawyer" },
    { name: "Stamp duty (MOT & loan)", basis: "fixed", value: 0, isVerified: false, note: "Not configured. Rules must be verified by a qualified professional" },
  ] satisfies UpfrontCostItem[],
};

/** Supports {project}, {location}, {unit}, {config}, {price}, {shortlist}, {consultant} */
export const whatsappTemplates: Record<WhatsAppContext, string> = {
  general: "Hi {consultant}, I'm looking for a home and would like some personal guidance.",
  project_overview: "Hi {consultant}, I'm interested in {project} ({location}). Could you share more details about this project?",
  unit_type: "Hi {consultant}, I'd like to know more about {unit} at {project} ({config}). {price}",
  price: "Hi {consultant}, could you share the latest price list and any current packages for {project}? I understand promotions are subject to the developer's terms.",
  availability: "Hi {consultant}, is {unit} at {project} still available? I understand availability needs your confirmation.",
  virtual_tour: "Hi {consultant}, I've been looking at the layout of {unit} at {project}. Could we arrange a viewing or a walkthrough?",
  financial_planner: "Hi {consultant}, I've used the financial planner on your site and would like to discuss an estimate for {project}.",
  comparison: "Hi {consultant}, I'm comparing these options: {shortlist}. Could you help me decide which suits me best?",
  viewing: "Hi {consultant}, I'd like to arrange a viewing for {project}{unit}.",
};
