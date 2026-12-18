import { IMAGES, KE, MEDIA_BASE as M } from "./projects";
import type { UnitType } from "./types";

/** 12 unit types migrated from Base44. All verified 4 bed / 3 bath from brochure floor plans. */

const PRICE_ON_REQUEST = "Price on request";
const WT_NOTE_BASE = "Redrawn from the EcoWorld Wellington Garden brochure for clarity.";
const WG_NOTE =
  "Not to scale. Redrawn from the EcoWorld Wellington Garden brochure for clarity; refer to the developer's sales kit for final layouts.";
const CONFIRM = "Availability requires consultant confirmation.";

const wgImage = { url: IMAGES.wellingtonSemiD, caption: "Garden Home 24' x 55' (semi detached)", label: "Artist's impression" as const };

const base = {
  storeys: "Double storey",
  bedrooms: 4,
  bathrooms: 3,
  priceLabel: PRICE_ON_REQUEST,
  availabilityStatus: "To be confirmed" as const,
};

const AP_NOTE = "Not to scale. Taken from the Airria Plus brochure; refer to the developer's sales kit and the SPA for final layouts.";
const AP_SPACES = ["Ground floor Bedroom 3 with Bath 2", "First floor study area", "Master bedroom with balcony", "Living, dining & kitchen", "Yard", "Car porch"];

const WT_SPACES = ["Ground floor Bedroom 4 with Bath 3", "Living & dining", "Kitchen & yard", "Store", "Car porch"];
const WG_SPACES = ["Four bedrooms", "Living & dining", "Kitchen", "Car porch"];


/* Kindle Estate */
const KE_PLAN = "https://kindle-estate.com.my/wp-content/uploads";
const KE_NOTE = "Not to scale. The developer's floor plan, linked from kindle-estate.com.my; refer to the SPA for final layouts.";
const KE_AVAIL = "Permit price range for this type group. Unit prices and availability must be confirmed with the consultant.";
const KE_LOWER = "Lower unit (ground floor)";
const KE_UPPER = "Upper unit (first floor + rooftop)";
const keUnit = (
  code: string,
  name: string,
  storeys: string,
  lotSize: string,
  mainSqft: number,
  accessorySqft: number,
  position: string,
  planPath: string,
  keySpaces: string[],
  priceLabel: string,
  sortOrder: number,
  opts: Partial<UnitType> = {},
): UnitType => ({
  id: `ke-${code.toLowerCase()}`,
  projectSlug: "kindle-estate",
  code,
  name,
  storeys,
  bedrooms: 3,
  bathrooms: 2,
  builtUpMin: mainSqft,
  builtUpMax: mainSqft,
  lotSize,
  variants: [
    { position: `${position}, main parcel (built up)`, builtUpSqft: mainSqft },
    { position: "Accessory parcel (outdoor space)", builtUpSqft: accessorySqft },
  ],
  keySpaces,
  floorPlanGround: `${KE_PLAN}/${planPath}`,
  floorPlanFirst: "",
  floorPlanColour: true,
  floorPlanNote: KE_NOTE,
  image: null,
  priceLabel,
  availabilityStatus: "To be confirmed",
  availabilityNote: KE_AVAIL,
  sortOrder,
  ...opts,
});
const KE_A = "RM547,680 to RM631,680";
const KE_B3 = "RM558,000 to RM581,280";
const LOWER = ["Terrace", "Direct access to linear park", "Two car porch spaces", "Airwell"];
const UPPER = ["Rooftop terrace", "Living, dining & kitchen", "Laundry"];
const STUDY = "Flexible work / study area";
const GARDEN = "Private garden";

const KE_UNITS: UnitType[] = [
  keUnit("A1", "Flourish Home Type A1", KE_LOWER, "24' x 90'", 1101, 420, "Intermediate", "2026/01/Type-A1.jpg", ["Courtyard", ...LOWER], KE_A, 1, {
    image: { url: KE.livingDining, caption: "Living and dining under the skylight", label: "Show unit" },
  }),
  keUnit("B1", "Flourish Home Type B1", KE_UPPER, "24' x 90'", 1134, 530, "Intermediate", "2026/01/Type-B1.jpg", UPPER, "RM525,280 to RM547,680", 2),
  keUnit("A2", "Serene Home Type A2", KE_LOWER, "29' x 90'", 1101, 697, "End lot", "2026/01/Type-A2.jpg", [GARDEN, ...LOWER], KE_A, 3),
  keUnit("A3", "Serene Home Type A3", KE_LOWER, "29' x 90'", 1101, 697, "End lot", "2026/01/Type-A3.jpg", [GARDEN, STUDY, ...LOWER], KE_A, 4),
  keUnit("B2", "Serene Home Type B2", KE_UPPER, "24' x 90'", 1220, 530, "End lot", "2026/03/Type-B2_2.jpg", UPPER, "RM547,680 to RM570,080", 5),
  keUnit("B3", "Serene Home Type B3", KE_UPPER, "24' x 90'", 1225, 603, "End lot", "2026/01/Type-B3.jpg", [STUDY, ...UPPER], KE_B3, 6),
  keUnit("A4", "Garden Home Type A4", KE_LOWER, "44' x 90'", 1101, 1516, "Corner lot", "2026/01/Type-A4.jpg", [GARDEN, STUDY, ...LOWER], KE_A, 7),
  keUnit("B4", "Garden Home Type B4", KE_UPPER, "24' x 90'", 1225, 603, "Corner lot", "2026/01/Type-B4.jpg", [STUDY, ...UPPER], KE_B3, 8),
  keUnit("A5", "Garden Home Type A5", KE_LOWER, "44' x 90'", 1101, 1521, "Corner lot", "2026/01/Type-A5.jpg", [GARDEN, ...LOWER], PRICE_ON_REQUEST, 9, {
    availabilityNote: "Type A5 is not listed in the permit price details. Price and availability must be confirmed with the consultant.",
  }),
  keUnit("B5", "Garden Home Type B5", KE_UPPER, "24' x 90'", 1220, 530, "Corner lot", "2026/01/Type-B5.jpg", UPPER, PRICE_ON_REQUEST, 10, {
    availabilityNote: "Type B5 is not listed separately in the permit price details. Price and availability must be confirmed with the consultant.",
  }),
  keUnit("A6", "Garden Home Type A6", KE_LOWER, "34' x 90'", 1101, 970, "End lot", "2026/01/Type-A6.jpg", [GARDEN, STUDY, ...LOWER], KE_A, 11),
  keUnit("B6", "Garden Home Type B6", KE_UPPER, "24' x 90'", 1225, 603, "End lot", "2026/01/Type-B6.jpg", [STUDY, ...UPPER], KE_B3, 12),
  keUnit("C", "Parkview Home Type C", KE_LOWER, "24' x 76'", 886, 387, "Parkview", "2026/01/Type-C.jpg", ["Courtyard", STUDY, "Direct access to tunnel park and linear park", "Two car porch spaces"], "RM435,680 to RM458,080", 13, {
    bedrooms: 2,
    image: { url: KE.showUnitTypeC, caption: "Show unit, Type C lower unit", label: "Show unit" },
  }),
  keUnit("D", "Parkview Home Type D", "Upper unit (first floor)", "32' x 76'", 1223, 269, "Parkview", "2026/03/Type-D_2.jpg", ["Balcony", "Living, dining & kitchen", "Located above the tunnel park"], "RM547,680 to RM570,080", 14),
  keUnit("E", "Parkview Home Type E", "Double storey", "24' x 76'", 1260, 387, "Parkview", "2026/01/Type-E.jpg", ["Courtyard", "Ground floor bedroom", "Store", "Direct access to tunnel park and linear park"], "RM603,680 to RM626,080", 15),
];

export const units: UnitType[] = [
  // Wellington Garden: Terrace Homes 18' x 65'
  {
    ...base,
    id: "wt-t2",
    projectSlug: "wellington-garden-terrace",
    code: "T2",
    name: "Terrace Home Type T2",
    builtUpMin: 1491,
    builtUpMax: 1491,
    lotSize: "18' x 65'",
    variants: [{ position: "Intermediate", builtUpSqft: 1491 }],
    keySpaces: WT_SPACES,
    floorPlanGround: `${M}/e031ac2a-ee18-49e1-8062-fc50e15f6d06.webp`,
    floorPlanFirst: `${M}/a2ef4437-b159-40af-a331-24e3e7b14845.webp`,
    floorPlanNote: `Not to scale. Brochure shows this plan for Types T2 & T5. ${WT_NOTE_BASE}`,
    image: null,
    availabilityNote: CONFIRM,
    sortOrder: 1,
  },
  {
    ...base,
    id: "wt-t3",
    projectSlug: "wellington-garden-terrace",
    code: "T3",
    name: "Terrace Home Type T3",
    builtUpMin: 1493,
    builtUpMax: 1493,
    lotSize: "18' x 65'",
    variants: [{ position: "Intermediate", builtUpSqft: 1493 }],
    keySpaces: WT_SPACES,
    floorPlanGround: `${M}/a937ad39-ab03-4c7f-9195-4d9202167940.webp`,
    floorPlanFirst: `${M}/bac0873c-2fa6-412f-8e0a-d4e4dee83cb2.webp`,
    floorPlanNote: `Not to scale. Brochure shows this plan for Types T3 & T5. ${WT_NOTE_BASE}`,
    image: null,
    availabilityNote: CONFIRM,
    sortOrder: 2,
  },
  {
    ...base,
    id: "wt-t5",
    projectSlug: "wellington-garden-terrace",
    code: "T5",
    name: "Terrace Home Type T5",
    builtUpMin: 1674,
    builtUpMax: 1674,
    lotSize: "18' x 65'",
    variants: [{ position: "Corner / End lot", builtUpSqft: 1674 }],
    keySpaces: ["Corner / end lot", ...WT_SPACES],
    floorPlanGround: `${M}/e031ac2a-ee18-49e1-8062-fc50e15f6d06.webp`,
    floorPlanFirst: `${M}/a2ef4437-b159-40af-a331-24e3e7b14845.webp`,
    floorPlanNote:
      "Not to scale. Brochure shows T5 alongside T2/T3 layouts; plan shown is the shared T2 & T5 layout. Confirm exact layout with the sales gallery.",
    image: null,
    availabilityNote: CONFIRM,
    sortOrder: 3,
  },

  // Wellington Garden: Garden Homes 24' x 55'
  {
    ...base,
    id: "wg-g1",
    projectSlug: "wellington-garden-homes",
    code: "G1",
    name: "Garden Home Type G1",
    builtUpMin: 1651,
    builtUpMax: 1655,
    lotSize: "24' x 55'",
    variants: [
      { position: "Corner / End", builtUpSqft: 1655 },
      { position: "Intermediate", builtUpSqft: 1651 },
    ],
    keySpaces: WG_SPACES,
    floorPlanGround: `${M}/77de5e6b-eaa6-47b0-a8e9-1095b0cb4363.webp`,
    floorPlanFirst: `${M}/9d51eb18-e74e-4c76-ac81-ba8caec5f699.webp`,
    floorPlanNote: WG_NOTE,
    image: wgImage,
    availabilityNote: CONFIRM,
    sortOrder: 1,
  },
  {
    ...base,
    id: "wg-g2",
    projectSlug: "wellington-garden-homes",
    code: "G2",
    name: "Garden Home Type G2",
    builtUpMin: 1659,
    builtUpMax: 1700,
    lotSize: "24' x 55'",
    variants: [
      { position: "Corner / End", builtUpSqft: 1700 },
      { position: "Intermediate", builtUpSqft: 1659 },
    ],
    keySpaces: WG_SPACES,
    floorPlanGround: `${M}/3ce6862e-8473-4874-9df6-97b18cb62f45.webp`,
    floorPlanFirst: `${M}/f35737f2-7582-4610-8342-e6e0c54839f2.webp`,
    floorPlanNote: WG_NOTE,
    image: wgImage,
    availabilityNote: CONFIRM,
    sortOrder: 2,
  },
  {
    ...base,
    id: "wg-g3",
    projectSlug: "wellington-garden-homes",
    code: "G3",
    name: "Garden Home Type G3",
    builtUpMin: 1652,
    builtUpMax: 1656,
    lotSize: "24' x 55'",
    variants: [
      { position: "Corner / End", builtUpSqft: 1656 },
      { position: "Intermediate", builtUpSqft: 1652 },
    ],
    keySpaces: WG_SPACES,
    floorPlanGround: `${M}/fc27577b-9d3e-4134-a015-2170e0acb1e9.webp`,
    floorPlanFirst: `${M}/b3312c51-c8b8-4027-93e0-26c2095500bd.webp`,
    floorPlanNote: WG_NOTE,
    image: wgImage,
    availabilityNote: CONFIRM,
    sortOrder: 3,
  },
  {
    ...base,
    id: "wg-g4",
    projectSlug: "wellington-garden-homes",
    code: "G4",
    name: "Garden Home Type G4",
    builtUpMin: 1694,
    builtUpMax: 1700,
    lotSize: "24' x 55'",
    variants: [
      { position: "Corner / End", builtUpSqft: 1700 },
      { position: "Intermediate", builtUpSqft: 1694 },
    ],
    keySpaces: WG_SPACES,
    floorPlanGround: `${M}/c62913af-6447-4c4e-bf48-e6521efbe3fa.webp`,
    floorPlanFirst: `${M}/963aea9c-937b-45b0-bfa7-d92feb08ef08.webp`,
    floorPlanNote: WG_NOTE,
    image: wgImage,
    availabilityNote: CONFIRM,
    sortOrder: 4,
  },

  // Airria Plus, Kundang: Phase 3 (price list dated 07/09/2026). The brochure shows plans for A1, B1, C1 and D1;
  // the other codes in the price list (A2 to A6, B2 to B6, C2, D2) share each type's lot size.
  {
    ...base,
    id: "ap-a1",
    projectSlug: "airria-plus",
    code: "A1",
    name: "Terrace Home Type A1",
    builtUpMin: 2046,
    builtUpMax: 2094,
    lotSize: "20' x 65'",
    variants: [
      { position: "Intermediate (A1, A2), from RM672,100", builtUpSqft: 2046 },
      { position: "End lot (A5, A6), RM684,500", builtUpSqft: 2046 },
      { position: "End lot with extra land (A3, A4), RM747,900 to RM791,000", builtUpSqft: 2094 },
    ],
    keySpaces: AP_SPACES,
    floorPlanGround: `${M}/1504e5b9-4c11-43fe-8a84-bc46f4c41a9e.webp`,
    floorPlanFirst: `${M}/ac2bbaeb-e99a-4b1e-9fcb-df10f69526dc.webp`,
    floorPlanNote: `${AP_NOTE} The brochure shows Type A1; confirm the layout of A2 to A6 with the consultant.`,
    image: { url: IMAGES.airriaFacade, caption: "Double storey terrace homes", label: "Artist's impression" },
    priceLabel: "RM672,100 to RM791,000",
    availabilityNote: "Net prices for 91 Type A lots in the Phase 3 price list (7 Sep 2026). Availability must be confirmed with the consultant.",
    sortOrder: 1,
  },
  {
    ...base,
    id: "ap-b1",
    projectSlug: "airria-plus",
    code: "B1",
    name: "Terrace Home Type B1",
    builtUpMin: 2165,
    builtUpMax: 2213,
    lotSize: "20' x 68'",
    variants: [
      { position: "Intermediate (B1, B2), from RM705,900", builtUpSqft: 2165 },
      { position: "End lot (B5, B6), RM720,800", builtUpSqft: 2165 },
      { position: "End lot with extra land (B3, B4), RM849,300 to RM897,600", builtUpSqft: 2213 },
    ],
    keySpaces: AP_SPACES,
    floorPlanGround: `${M}/2da94cba-aa1a-45c5-9f3a-d4fc3cf3919b.webp`,
    floorPlanFirst: `${M}/91f72b18-6509-4e2f-a649-1a1c64679393.webp`,
    floorPlanNote: `${AP_NOTE} The brochure shows Type B1; confirm the layout of B2 to B6 with the consultant.`,
    image: null,
    priceLabel: "RM705,900 to RM897,600",
    availabilityNote: "Net prices for 55 Type B lots in the Phase 3 price list (7 Sep 2026). Availability must be confirmed with the consultant.",
    sortOrder: 2,
  },
  {
    ...base,
    id: "ap-c1",
    projectSlug: "airria-plus",
    code: "C1",
    name: "Terrace Home Type C1 (corner)",
    builtUpMin: 2308,
    builtUpMax: 2308,
    lotSize: "22' x 65'",
    variants: [{ position: "Corner (C1, C2), RM890,000", builtUpSqft: 2308 }],
    keySpaces: [...AP_SPACES, "Side patio"],
    floorPlanGround: `${M}/009a4856-c85f-4706-9924-aa13927cef48.webp`,
    floorPlanFirst: `${M}/84c0c6bf-e225-4bbd-9031-0ee162aa293e.webp`,
    floorPlanNote: `${AP_NOTE} The brochure shows Type C1; confirm the layout of C2 with the consultant.`,
    image: null,
    priceLabel: "RM890,000",
    availabilityNote: "Net price for the 4 Type C corner lots in the Phase 3 price list (7 Sep 2026). Availability must be confirmed with the consultant.",
    sortOrder: 3,
  },
  {
    ...base,
    id: "ap-d1",
    projectSlug: "airria-plus",
    code: "D1",
    name: "Terrace Home Type D1 (corner & end)",
    builtUpMin: 2443,
    builtUpMax: 2443,
    lotSize: "22' x 68'",
    variants: [
      { position: "End lot with extra land (D1, D2), RM952,000 to RM981,500", builtUpSqft: 2443 },
      { position: "Corner (D1, D2), RM1,005,400 to RM1,074,200", builtUpSqft: 2443 },
    ],
    keySpaces: [...AP_SPACES, "Side patio"],
    floorPlanGround: `${M}/c5d34dc5-200d-43c4-9480-db879f01a0a0.webp`,
    floorPlanFirst: `${M}/f3193519-0481-41fa-a2ad-d931365a208d.webp`,
    floorPlanNote: `${AP_NOTE} The brochure shows Type D1; confirm the layout of D2 with the consultant.`,
    image: null,
    priceLabel: "RM952,000 to RM1,074,200",
    availabilityNote: "Net prices for the 6 Type D lots in the Phase 3 price list (7 Sep 2026). Land area 2,852 to 4,370 sq ft. Availability must be confirmed with the consultant.",
    sortOrder: 4,
  },

  // Kindle Estate, Rawang: 2 storey townhouses split into a lower unit and an upper unit (each its own home).
  // Sizes, rooms and plans from the developer's floor plan sheets; prices are the permit min/max per type group.
  ...KE_UNITS,
];
