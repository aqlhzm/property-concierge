import type { HeroSlide } from "@/components/hero-slideshow";
import type { GalleryImage, Project, Spec, VirtualTour } from "./types";

/**
 * Project content migrated from the Base44 app (6b03e14baf639027c969822b) on 23 Nov 2026.
 * Every value comes from the developer brochures. Do not add figures that are not in a verified source.
 * Floor plans are still hosted on Base44 media storage; photography is HD (see IMAGES).
 */


/**
 * HD imagery: the Base44 originals were only 800 to 1000px wide, so they were upscaled to 4K
 * (Higgsfield, bytedance upscaler) and re encoded as 2560px WebP. The Terrace render was
 * cropped to remove brochure text. Hosted on the owner's Higgsfield media storage.
 */
const HD = "https://d2ol7oe51mr4n9.cloudfront.net/user_2wyjxahmz9PtKeHoIbEemDKyafc";

export const IMAGES = {
  /** Home hero: Stargazer's Gazebo, upscaled to 3840x2215 (the gazebo sign is kept from the original so its lettering stays exact) */
  gazebo: `${HD}/024ad470-fe7a-4ca5-93bf-f01d216beea2.webp`,
  wellingtonSemiD: `${HD}/c46a4708-29a1-4433-97fa-fe3e4f80aa50.webp`,
  wellingtonTerrace: `${HD}/6d81629e-efa6-4b86-be94-89ce0325be62.webp`,
  portrait: `${HD}/41eeccf2-e265-4d21-a032-5f9c9b498fe5.webp`,
  /** Owner-supplied keys photo: cropped waist to just above the head (4:5), lighting graded, upscaled to 4K */
  portraitKeys: `${HD}/120b6b04-3156-4b78-9d84-5625b521806d.webp`,
  /** Owner, seated on a stool in his own brown suit against the same sage wall (pose from the owner's reference). Face kept from his real photo; 1520x2688 (9:16). */
  portraitSeated: `${HD}/189f4455-8881-4ab7-92d4-3bb22fd478d5.webp`,
  /** portraitSeated cropped from just below the chest to above the head, upscaled to 4K (3978x4096) */
  portraitSeatedChest: `${HD}/f0e79b7b-8a22-4111-a3a4-7b5468fe1c25.webp`,
  /**
   * Owner's sofa portrait (brown suit, adjusting his watch): only the watch was redrawn, after the owner's reference
   * (cushion steel case, silver dial, steel bracelet) and composited only above the line of his fingers, so the
   * fingers, face and everything else are the original photo. The new watch is pasted from its own high resolution
   * render after the 4K upscale, so the upscaler cannot redraw the dial. Cropped knee to just above the head (4:5), upscaled to 4K (3291x4096).
   */
  portraitSofaWatch: `${HD}/d94ca3a9-5f68-45a2-8b9c-3cc1a2337e26.webp`,
  /** Head-and-shoulders crop of portraitSeated, for round avatars (380x380) */
  portraitSeatedFace: `${HD}/ab01bf0b-f607-496b-a1b1-11add7c38c47.webp`,
  /** The same photo, animated subtly (key sways, pointing finger moves). First and last frames match it, so it loops seamlessly. */
  portraitKeysLoop: `${HD}/dcc7f0be-799d-4e85-a4d3-19aa7fcf6832.mp4`,
  portraitKeysLoopSmall: `${HD}/2ed4494d-9bf4-4855-8cec-fd01b3effc54.mp4`,
  /** Home hero cinemagraph mask, made from the photo: R = sky (drifts), G = trees (sway); gazebo held still */
  /** Link previews (Open Graph), 1200x630 JPEG under 110KB so WhatsApp and Facebook show them */
  ogDefault: `${HD}/75bf974c-1d36-4cd4-8e16-7222cc473e92.jpg`,
  ogAbout: `${HD}/8e83fb6a-d931-4d65-bcc0-6093355ccae9.jpg`,
  /** Journey film (scroll-scrubbed): blueprint of Wellington Garden Homes becoming the finished render. Short GOP for smooth seeking. */
  journeyFilm: `${HD}/edae5c31-ee9b-47bb-b865-720d1f9d0e4f.mp4`,
  journeyFilmSmall: `${HD}/c984ebfc-d35e-4f7b-962e-283c91b5b293.mp4`,
  /** VP9 in MP4, for browsers without H.264 */
  journeyFilmVp9: `${HD}/c1a179af-18ac-4848-9790-aa9d5407c8c8.mp4`,
  journeyPoster: `${HD}/b076f37b-b1dc-4fd8-9777-2c394d9738df.webp`,
  journeyStill: `${HD}/eab0ceb2-b75c-4090-81f1-83bec111517a.webp`,
  /**
   * Airria Plus, Kundang (added 24 Nov 2026). The developer's renders (owner-supplied JPEGs; the aerial is cropped
   * from the brochure spread) were retouched for photographic realism with GPT Image 2.6 at 4K, keeping the design,
   * layout and people unchanged, then checked side by side against the originals. 2560px WebP.
   */
  airriaClubhouse: `${HD}/277c1376-77a2-47b6-b2fe-28f93df16991.webp`,
  airriaFacade: `${HD}/b1e42b94-1ec5-40df-bed1-706f6be9a1f4.webp`,
  airriaLakePark: `${HD}/f94193a7-78da-4d75-a49f-e3a0a2ec3997.webp`,
  airriaTreeHouse: `${HD}/b18dfbf1-ede8-4b7a-a577-95d8f27d5cba.webp`,
  airriaPlayground: `${HD}/536f0abb-1034-4e2a-8ab9-4b9a39218ea5.webp`,
  airriaAerial: `${HD}/5d1592e0-38c3-44cd-ae81-d910a2928e75.webp`,
} as const;

/**
 * Kindle Estate, Rawang (added 17 Dec 2026): the owner's own photos from the sales gallery and show units
 * (Google Drive "Kindle Estate Content"), lightly levelled and resized, served from /public.
 */
const KE_DIR = "/projects/kindle-estate";
export const KE = {
  townhouseRow: `${KE_DIR}/townhouse-row.webp`,
  showUnitTypeC: `${KE_DIR}/show-unit-type-c.webp`,
  showUnitEntrance: `${KE_DIR}/show-unit-entrance.webp`,
  showVillage: `${KE_DIR}/show-village.webp`,
  entranceSign: `${KE_DIR}/entrance-sign.webp`,
  livingDining: `${KE_DIR}/living-dining.webp`,
  kitchenIsland: `${KE_DIR}/kitchen-island.webp`,
  livingColour: `${KE_DIR}/living-colour.webp`,
  studyNook: `${KE_DIR}/study-nook.webp`,
  rooftopTerrace: `${KE_DIR}/rooftop-terrace.webp`,
  salesGallery: `${KE_DIR}/sales-gallery.webp`,
  cover: `${KE_DIR}/cover-sales-gallery.webp`,
  typeCFacade: `${KE_DIR}/type-c-facade.webp`,
  townhouseLandscape: `${KE_DIR}/townhouse-landscape.webp`,
  salesGallerySide: `${KE_DIR}/sales-gallery-side.webp`,
  pondGarden: `${KE_DIR}/pond-garden.webp`,
  gardenWalkway: `${KE_DIR}/garden-walkway.webp`,
  parkPavilion: `${KE_DIR}/park-pavilion.webp`,
} as const;

/** Link preview per development (1200x630 JPEG, labelled "Artist's impression") */
export const OG_BY_SLUG: Record<string, string> = {
  "wellington-garden-terrace": `${HD}/331f0c17-521c-4bcc-988b-34da0c72c29f.jpg`,
  "wellington-garden-homes": `${HD}/e1a47948-7341-4e3f-aca0-9d6a4d858d52.jpg`,
  "airria-plus": `${HD}/a207083f-d0d9-466c-8eab-bf6338b09157.jpg`,
};

/**
 * Home hero slideshow: Airria Plus grounds. Brochure renders upscaled to 4K, animated with Kling 3.0
 * (4K, locked camera, ambient motion only), then encoded 1920x1080 and 1080x1920 for the web.
 * The playground clips have people and the phone sky held to the first frame (no invented figures or clouds).
 * Slide 1 is the garden gazebo with the aqilgotkeys dragonfly painted on its oval plaque in place of the
 * developer lettering (home hero only; the Wellington gallery keeps the original render).
 */
export const HERO_SLIDES: HeroSlide[] = [
  {
    name: "Eco Grandeur, Puncak Alam",
    alt: "White garden gazebo in a formal park, the aqilgotkeys dragonfly on its plaque",
    video: `${HD}/6900d99b-656f-460b-addc-aad0ce4adc42.mp4`,
    poster: `${HD}/84a03812-7d58-49ce-ba18-2f1199f95433.webp`,
    videoPortrait: `${HD}/ddd27948-c77c-4bb4-b518-a12f070cf772.mp4`,
    posterPortrait: `${HD}/94ca0298-c509-42ff-99ae-7d6469fb5168.webp`,
  },
  {
    name: "Airria Plus, Kundang",
    alt: "Airria Plus clubhouse and infinity pool by the central lake at dusk",
    video: `${HD}/08fcfd8b-3851-4033-a24a-2613a77f6903.mp4`,
    poster: `${HD}/5090aa2a-a398-4967-8305-3b94370ad88c.webp`,
    videoPortrait: `${HD}/fa3087ad-c988-4b81-8e9a-3d0314c1d2f8.mp4`,
    posterPortrait: `${HD}/e7b1ef92-41a1-4da8-9ec6-50ec998a3990.webp`,
  },
  {
    name: "Airria Plus, Kundang",
    alt: "Airria Plus central lake park with swans, willows and the amphitheatre deck",
    video: `${HD}/8a062847-d431-4f00-a3ff-26deefca1a77.mp4`,
    poster: `${HD}/250277b6-78dd-42fc-b374-cedf43f063a6.webp`,
    videoPortrait: `${HD}/cab3fbe0-ee40-4706-a21d-b9f2585ea8a2.mp4`,
    posterPortrait: `${HD}/a7b5f4e7-98b1-43d1-83fb-f47bbb02f50c.webp`,
  },
  {
    name: "Airria Plus, Kundang",
    alt: "Airria Plus lakeside jogging and cycling track at golden hour, seen from the tree house",
    video: `${HD}/3739e9db-17b7-4fcd-b2da-e144480d45fa.mp4`,
    poster: `${HD}/920eaae4-bfb9-4ec3-a902-9137902d933e.webp`,
    videoPortrait: `${HD}/a7543618-f427-475b-98ee-085a33eec99d.mp4`,
    posterPortrait: `${HD}/93169e30-8f55-4a27-90eb-3920da63d2eb.webp`,
  },
  {
    name: "Airria Plus, Kundang",
    alt: "Airria Plus kids playground beside the clubhouse",
    video: `${HD}/617c1136-15f1-48be-8636-3dbf3d735b73.mp4`,
    poster: `${HD}/8587ef9b-6959-4fcb-8c91-e13c8efe18a8.webp`,
    videoPortrait: `${HD}/27e0f7dd-c53b-4eac-85c0-8c68f48743b8.mp4`,
    posterPortrait: `${HD}/888ead8e-4fe4-44c5-80ec-fc217a185e72.webp`,
  },
];

/** Base for floor plans: owner's media storage (moved off Base44, 24 Nov 2026; byte-identical copies). */
export const MEDIA_BASE = HD;

const gazebo: GalleryImage = {
  url: IMAGES.gazebo,
  caption: "Stargazer's Gazebo, Wellington Garden",
  label: "Artist's impression",
  set: "facilities",
};

/**
 * Owner-supplied illustrations (AI renders in the owner's style, served from /public/gallery, 11 Dec 2026).
 * They are not developer material and do not show a specific unit, so every one is labelled "Illustration";
 * the interiors are styling ideas only. Owner to confirm the outdoor scenes match Wellington Garden before launch.
 */
const ILLUSTRATION = {
  terraceFacade: { url: "/gallery/terrace-facade.webp", caption: "Double storey facade, styled", label: "Illustration", set: "exterior" },
  gardenHomeFacade: { url: "/gallery/garden-home-facade.webp", caption: "Garden home facade and driveway, styled", label: "Illustration", set: "exterior" },
  gazeboSunset: { url: "/gallery/gazebo-sunset.webp", caption: "Gazebo lawn at sunset", label: "Illustration", set: "facilities" },
  lakesideWalk: { url: "/gallery/lakeside-walk.webp", caption: "Lakeside walkway", label: "Illustration", set: "facilities" },
  gatedEntrance: { url: "/gallery/gated-entrance.webp", caption: "Guarded entrance", label: "Illustration", set: "facilities" },
  living: { url: "/gallery/living-idea.webp", caption: "Living room styling idea", label: "Illustration", set: "interior" },
  dining: { url: "/gallery/dining-idea.webp", caption: "Dining and dry kitchen styling idea", label: "Illustration", set: "interior" },
  bedroom: { url: "/gallery/bedroom-idea.webp", caption: "Ground floor bedroom styling idea", label: "Illustration", set: "interior" },
} satisfies Record<string, GalleryImage>;

/**
 * Owner-supplied Wellington Garden house and Eco Grandeur landscape images (18 Dec 2026).
 * They replace the earlier styled facades; still owner illustrations, so labelled "Illustration".
 */
const WG_OWNER = {
  gardenHomesPair: { url: "/projects/wellington-garden/garden-homes-cover.webp", caption: "Garden homes with driveways, at dusk", label: "Illustration", set: "exterior" },
  gardenHomeDusk: { url: "/projects/wellington-garden/garden-home-dusk.webp", caption: "Garden home facade at sunset", label: "Illustration", set: "exterior" },
  playground: { url: "/projects/eco-grandeur/playground-park.webp", caption: "Playground and park walkway at dusk", label: "Illustration", set: "facilities" },
  eventLawn: { url: "/projects/eco-grandeur/event-lawn-hall.webp", caption: "Event lawn and hall at sunset", label: "Illustration", set: "facilities" },
} satisfies Record<string, GalleryImage>;

/**
 * Official virtual tours on EcoWorld's Eco Grandeur site (Wellington Garden VR page),
 * checked 11 Dec 2026. Linked, never copied: the photos stay on the developer's site.
 */
const EG_SOURCE = "EcoWorld Eco Grandeur";
const WG_TOUR = {
  showUnit: { name: "Show units, Types G2 & T3", url: "https://ecoworld.my/ecograndeur/360/wellington-garden-home/", kind: "Show unit", source: EG_SOURCE },
  moveInEasy: { name: "Move-In Easy furnished homes, Types G1, G3 & G4", url: "https://egwellingtonid.panoedge.com/", kind: "Show unit", source: EG_SOURCE },
  t2: { name: "Terrace Home, Type T2", url: "https://kuula.co/share/collection/7qR4m?logo=0&info=0&fs=1&vr=1&sd=1&initload=0&thumbs=1", kind: "3D tour", source: EG_SOURCE },
  t3: { name: "Terrace Home, Type T3", url: "https://kuula.co/share/collection/7qwYw?logo=0&info=0&fs=1&vr=1&sd=1&initload=0&thumbs=1", kind: "3D tour", source: EG_SOURCE },
  g3: { name: "Garden Home, Type G3", url: "https://kuula.co/share/collection/7qtBk?logo=0&info=0&fs=1&vr=1&sd=1&initload=0&thumbs=1", kind: "3D tour", source: EG_SOURCE },
  g4: { name: "Garden Home, Type G4", url: "https://kuula.co/share/collection/7qyHy?logo=0&info=0&fs=1&vr=1&initload=0&thumbs=1", kind: "3D tour", source: EG_SOURCE },
} satisfies Record<string, VirtualTour>;

const SALES_GALLERY = {
  name: "EcoWorld Gallery @ Eco Grandeur",
  address:
    "Lot 6232, Persiaran Mokhtar Dahari, Eco Grandeur, 42300 Bandar Puncak Alam, Selangor Darul Ehsan",
  hours: "Mon to Fri, 9am to 6pm · Weekends and public holidays, 10am to 6pm",
  phone: "+603 3270 2525",
  wazeQuery: "Eco Grandeur Sales Gallery",
};

const ACCESS =
  "Accessible via the LATAR Highway, Guthrie Corridor Expressway (GCE) and DASH Highway.";

const DISCLAIMER_BASE =
  "All illustrations, art renderings and photographs are artist's impressions only. Plans, layouts, specifications and information are subject to change and do not constitute an offer or contract. Please refer to the sale and purchase agreement of the actual unit purchased.";

const WELLINGTON_FACILITIES = ["Grand Entrance", "Wellington Place", "Stargazer's Gazebo", "Pocket Garden"];

const wellingtonSpecs = (firstFloor: string): Spec[] => [
  { group: "Structure", item: "Structure", value: "Reinforced Concrete" },
  { group: "Structure", item: "Wall", value: "Brickworks / Reinforced Concrete" },
  { group: "Structure", item: "Roof cover", value: "Roof Tiles / Concrete Slab / Metal Deck" },
  { group: "Structure", item: "Ceiling", value: "Concrete Slab / Plaster Ceiling" },
  { group: "Openings", item: "Windows", value: "Aluminium Framed Glass Casement / Top Hung / Fixed Glass" },
  { group: "Openings", item: "Main entrance", value: "Solid Core Door" },
  { group: "Finishes", item: "Ground floor (living/dining/kitchen/bedroom)", value: "Porcelain Tiles" },
  { group: "Finishes", item: "First floor bedrooms", value: firstFloor },
  { group: "Finishes", item: "Kitchen wall", value: "1500mm High Ceramic Wall Tiles / Plaster & Paint" },
  { group: "Finishes", item: "Bath wall", value: "2700mm High Ceramic Tiles / Plaster & Paint" },
  { group: "Sanitary", item: "WC / Wash basins / Showers", value: "3 / 3 / 3" },
  { group: "Sanitary", item: "Kitchen sink", value: "1" },
  { group: "Electrical", item: "Air conditioner points", value: "2" },
  { group: "Electrical", item: "Water heater points", value: "3" },
  { group: "Electrical", item: "Fiber wall socket", value: "1" },
  { group: "External", item: "Fencing", value: "Brick Wall and Metal Grille" },
  { group: "External", item: "Turfing", value: "Provided" },
];

export const projects: Project[] = [
  {
    slug: "wellington-garden-terrace",
    name: "Wellington Garden",
    productName: "Terrace Homes",
    productLabel: "Double Storey Terrace Home · 18' x 65'",
    propertyType: "Double Storey Terrace Home",
    category: "Landed",
    township: "Eco Grandeur",
    location: "Bandar Puncak Alam",
    state: "Selangor",
    tagline: "Come home to where verdant landscapes await you.",
    lifestyle: "Contemporary living with generous family spaces in an established premium township.",
    description:
      "With eye catching and elegant facades, the spacious and well planned terrace homes in Wellington Garden are designed for discerning individuals who value the important things in life. Located in the up and coming district northwest of the Klang Valley, Eco Grandeur is accessible via the LATAR Highway, Guthrie Corridor Expressway and DASH Highway.",
    highlights: [
      "4 bedrooms · 3 bathrooms",
      "Built up 1,469 to 1,694 sq ft (per permit details)",
      "Leasehold 99 years (expiry 16/06/2121)",
      "Expected completion November 2026",
      "Current package: from about RM580k, up to RM50k in rebates",
    ],
    facilities: WELLINGTON_FACILITIES,
    heroImage: { url: IMAGES.wellingtonTerrace, caption: "Terrace Homes, Types T2 & T5", label: "Artist's impression" },
    cardImage: { url: "/projects/wellington-garden/terrace-cover.webp", caption: "Terrace home at dusk", label: "Illustration" },
    gallery: [
      { url: IMAGES.wellingtonTerrace, caption: "Terrace Homes, Types T2 & T5", label: "Artist's impression", set: "exterior" },
      ILLUSTRATION.terraceFacade,
      ILLUSTRATION.living,
      ILLUSTRATION.dining,
      ILLUSTRATION.bedroom,
      gazebo,
      ILLUSTRATION.gazeboSunset,
      ILLUSTRATION.lakesideWalk,
      ILLUSTRATION.gatedEntrance,
      WG_OWNER.playground,
      WG_OWNER.eventLawn,
    ],
    virtualTours: [WG_TOUR.showUnit, WG_TOUR.t2, WG_TOUR.t3],
    lotSize: "18' x 65'",
    builtUpMin: 1469,
    builtUpMax: 1694,
    totalUnits: 305,
    bedrooms: 4,
    bathrooms: 3,
    priceMin: 781200,
    priceMax: 1144800,
    showPrice: true,
    priceRangeLabel: "Permit price range",
    priceNote:
      "Minimum and maximum prices as stated in the advertising permit details for phases P2F-2 and P2F-4 (Types T1 to T5), before packages. With the current promotion (December 2026), homes start from about RM580k, with rebates of up to RM50k. Intermediate lots: Bumiputera 15% + RM20,000, non-Bumiputera 10% + RM20,000. Corner lots: Bumiputera 12% + RM45,000 instalment, non-Bumiputera 9% + RM26,000 instalment assistance, both with RM4,200 maintenance fee. End lots: Bumiputera 12% + RM43,000 instalment, non-Bumiputera 9% + RM24,000 instalment, both with RM4,200 maintenance fee. Selected rows (all lot types): Bumiputera 15% + RM50,000, non-Bumiputera 10% + RM50,000. Unit level pricing and packages must be confirmed with the consultant.",
    priceSource: "Developer digital brochure (Advertising & Sales Permit 14505-7/10-2027/0781(R)-(S)); EcoWorld promotion, December 2026",
    priceLastVerified: "2026-12-18",
    bumiputraDiscount: "12% to 15% for Bumiputera, 9% to 10% for non-Bumiputera (current package)",
    salesStatus: "Selling, availability to be confirmed with consultant",
    expectedCompletion: "November 2026",
    landTenure: "Leasehold, 99 years (expiry 16/06/2121)",
    landEncumbrances: null,
    restrictionOfInterest:
      "The land can be transferred, leased or charged with prior approval by the State Authority",
    developerBrand: "EcoWorld",
    developerEntity: "Paragon Pinnacle Sdn. Bhd. (1098122-T)",
    developerLicense: "14505/09-2028/1134(R) · valid 21/09/2023 to 20/09/2028",
    advertisingPermit: "14505-7/10-2027/0781(R)-(S)",
    advertisingPermitValidity: "05/10/2026 to 04/10/2027",
    approvingAuthority: "Majlis Perbandaran Kuala Selangor (MPKS)",
    buildingPlanRef:
      "Bil. (20) dlm. MDKS 200.11/280/4/12/2022-01 / 03, Bil. (21) dlm. MDKS 200.11/280/4/12/2022-02 & Bil. (19) dlm. MDKS 200.11/280/4/12/2022-04",
    locationAccessNote: ACCESS,
    salesGallery: SALES_GALLERY,
    specifications: wellingtonSpecs("Ceramic Tiles"),
    disclaimer: `${DISCLAIMER_BASE} Iklan ini telah diluluskan oleh Jabatan Perumahan Negara.`,
    whatsappProjectLine: "Wellington Garden Terrace Homes (18' x 65') at Eco Grandeur, Bandar Puncak Alam",
    dataSource: "EG Wellington Garden Terrace Home digital brochure",
    contentLastUpdated: "2026-12-20",
    featuredOrder: 2,
    theme: { accent: "#8FD9B6" },
  },
  {
    slug: "wellington-garden-homes",
    name: "Wellington Garden",
    productName: "Garden Homes",
    productLabel: "Double Storey Garden Home · 24' x 55'",
    propertyType: "Double Storey Garden Home",
    category: "Landed",
    township: "Eco Grandeur",
    location: "Bandar Puncak Alam",
    state: "Selangor",
    tagline: "Enjoy a life of serenity in a safe and verdant environment.",
    lifestyle: "More room to grow, with a garden-inspired residential experience designed around family living.",
    description:
      "Wellington Garden brings a new iteration of beautiful, well planned garden homes. With four bedrooms, these homes offer the space to suit your unique requirements. Located in the up and coming district northwest of the Klang Valley, Eco Grandeur is accessible via the LATAR Highway, Guthrie Corridor Expressway and DASH Highway.",
    highlights: [
      "4 bedrooms · 3 bathrooms",
      "Built up 1,651 to 1,700 sq ft",
      "Types G1 to G4, corner/end and intermediate",
      "Expected completion November 2026",
      "Current package: from about RM680k, up to RM90k in rebates",
    ],
    facilities: WELLINGTON_FACILITIES,
    heroImage: { url: IMAGES.wellingtonSemiD, caption: "Garden Home 24' x 55' (semi detached)", label: "Artist's impression" },
    cardImage: { url: WG_OWNER.gardenHomesPair.url, caption: WG_OWNER.gardenHomesPair.caption, label: "Illustration" },
    gallery: [
      { url: IMAGES.wellingtonSemiD, caption: "Garden Home 24' x 55' (semi detached)", label: "Artist's impression", set: "exterior" },
      WG_OWNER.gardenHomesPair,
      WG_OWNER.gardenHomeDusk,
      ILLUSTRATION.living,
      ILLUSTRATION.dining,
      ILLUSTRATION.bedroom,
      gazebo,
      ILLUSTRATION.gazeboSunset,
      ILLUSTRATION.lakesideWalk,
      ILLUSTRATION.gatedEntrance,
      WG_OWNER.playground,
      WG_OWNER.eventLawn,
    ],
    virtualTours: [WG_TOUR.showUnit, WG_TOUR.moveInEasy, WG_TOUR.g3, WG_TOUR.g4],
    lotSize: "24' x 55'",
    builtUpMin: 1651,
    builtUpMax: 1700,
    totalUnits: 300,
    bedrooms: 4,
    bathrooms: 3,
    priceMin: 976800,
    priceMax: 1252800,
    showPrice: true,
    priceRangeLabel: "Permit price range",
    priceNote:
      "Range combines permit details for P2F-1 (RM990,000 to RM1,230,000; 174 units) and P2F-3 (RM976,800 to RM1,252,800; 126 units), before packages. With the current promotion (December 2026), homes start from about RM680k, with rebates of up to RM90k. Package: Bumiputera 15% + RM45,000 + free MOT or RM20,000; non-Bumiputera 10% + RM45,000 + free MOT or RM20,000. Selected rows are open on a first come, first served basis for buyers ready to sign the SPA (loan approved or cash). Unit level pricing and packages must be confirmed with the consultant.",
    priceSource: "Developer brochure (Advertising & Sales Permit 14505-7/10-2027/0781(R)-(S)); EcoWorld promotion, December 2026",
    priceLastVerified: "2026-12-18",
    bumiputraDiscount: "15% for Bumiputera, 10% for non-Bumiputera (current package)",
    salesStatus: "Selling, selected rows open now on a first come, first served basis",
    expectedCompletion: "November 2026",
    landTenure: "99 years (expiry 16/06/2121)",
    landEncumbrances: null,
    restrictionOfInterest:
      "The land can be transferred, leased or charged with prior approval by the State Authority",
    developerBrand: "EcoWorld",
    developerEntity: "Paragon Pinnacle Sdn. Bhd. (1098122-T)",
    developerLicense: "14505/09-2028/1134(A) · valid 21/09/2023 to 20/09/2028",
    advertisingPermit: "14505-7/10-2027/0781(R)-(S)",
    advertisingPermitValidity: "05/10/2026 to 04/10/2027",
    approvingAuthority: "Majlis Perbandaran Kuala Selangor (MPKS)",
    buildingPlanRef:
      "Bil. (20) dlm. MDKS 200.11/280/4/12/2022-01 / 03, Bil. (21) dlm. MDKS 200.11/280/4/12/2022-02 & Bil. (19) dlm. MDKS 200.11/280/4/12/2022-04",
    locationAccessNote: ACCESS,
    salesGallery: SALES_GALLERY,
    specifications: wellingtonSpecs("Laminated Timber"),
    disclaimer: `${DISCLAIMER_BASE} Iklan ini telah diluluskan oleh Jabatan Perumahan Negara.`,
    whatsappProjectLine: "Wellington Garden Garden Homes (24' x 55') at Eco Grandeur, Bandar Puncak Alam",
    dataSource: "EG Wellington Garden Home brochure",
    contentLastUpdated: "2026-12-20",
    featuredOrder: 3,
    theme: { accent: "#BFCDB3" },
  },
  {
    slug: "airria-plus",
    name: "Airria Plus",
    productName: "Terrace Homes",
    productLabel: "Double Storey Terrace Home · 20' x 65' to 22' x 68'",
    propertyType: "Double Storey Terrace Home",
    category: "Landed",
    township: "Kundang",
    location: "Rawang",
    state: "Selangor",
    tagline: "Homes of modern nostalgia. Life in rewind.",
    lifestyle: "Find your own pace by a 7 acre lake park with 26 facilities, away from city traffic.",
    description:
      "Airria Plus is a 59 acre residential development in Kundang, planned around a 7 acre central lake park. The double storey terrace homes pair a clean modern facade with a quieter pace of life: an evening walk by the lake, children playing outside, family close by. Every type has four bedrooms and three bathrooms, including a ground floor bedroom and a first floor study area, and residents share a clubhouse on the lake.",
    highlights: [
      "4 bedrooms · 3 bathrooms in every type",
      "Built up 2,046 to 2,443 sq ft",
      "59 acre development with a 7 acre central lake park",
      "Phase 3 price list: 156 lots, from RM672,100",
    ],
    facilities: [
      "Clubhouse with gymnasium",
      "Badminton court",
      "25m lap pool & wading pool",
      "7 acre central lake park",
      "Tree house & jungle trail",
      "1km jogging & cycling track",
      "Amphitheatre",
      "Kids playgrounds",
      "Outdoor gyms",
      "BBQ pit",
      "Multi purpose sport court",
      "Community spice garden",
      "Kindergarten",
      "Surau",
      "Café",
      "Guard house",
    ],
    // Owner: the listing card shows the clubhouse; the project page opens on the homes themselves.
    heroImage: { url: IMAGES.airriaFacade, caption: "Double storey terrace homes", label: "Artist's impression" },
    cardImage: { url: "/projects/airria-plus/clubhouse-cover.webp", caption: "Clubhouse and pool at dusk", label: "Illustration" },
    gallery: [
      { url: IMAGES.airriaFacade, caption: "Double storey terrace homes", label: "Artist's impression", set: "exterior" },
      { url: IMAGES.airriaAerial, caption: "Aerial view of the 59 acre development", label: "Artist's impression", set: "exterior" },
      { url: IMAGES.airriaClubhouse, caption: "Clubhouse and infinity pool by the central lake", label: "Artist's impression", set: "facilities" },
      { url: IMAGES.airriaLakePark, caption: "Central lake park and amphitheatre deck", label: "Artist's impression", set: "facilities" },
      { url: IMAGES.airriaTreeHouse, caption: "Tree house overlooking the lake", label: "Artist's impression", set: "facilities" },
      { url: IMAGES.airriaPlayground, caption: "Kids playground at the clubhouse", label: "Artist's impression", set: "facilities" },
    ],
    lotSize: "20' x 65' to 22' x 68'",
    builtUpMin: 2046,
    builtUpMax: 2443,
    totalUnits: 156,
    totalUnitsLabel: "156 lots in the Phase 3 price list (Blocks 24, 25, 31 to 35, 37 to 43)",
    bedrooms: 4,
    bathrooms: 3,
    priceMin: 672100,
    priceMax: 1074200,
    showPrice: true,
    priceRangeLabel: "Phase 3 price range",
    priceNote:
      "Net selling prices from the developer's Phase 3 price list dated 7 September 2026. Lots reserved for Bumiputera buyers carry a 7% discount on the gross SPA price; their net price after the discount is shown. Prices, packages and availability change, so confirm the unit with the consultant before deciding.",
    priceSource: "Adenland Airria Plus Phase 3 selling price list (07/09/2026)",
    priceLastVerified: "2026-11-24",
    bumiputraDiscount: "7% on Bumiputera lots (71 of the 156 Phase 3 lots)",
    salesStatus: "Phase 3 selling, availability to be confirmed with consultant",
    expectedCompletion: "To be confirmed",
    landTenure: "Not stated in the brochure or price list",
    landEncumbrances: null,
    restrictionOfInterest: "Not stated in the brochure or price list",
    developerBrand: "Adenland",
    developerEntity: "Adenland (Kundang) Sdn Bhd (970958-D)",
    developerLicense: "Not stated in the brochure or price list",
    advertisingPermit: "Not stated in the brochure or price list",
    advertisingPermitValidity: "Not stated in the brochure or price list",
    approvingAuthority: "Not stated in the brochure or price list",
    buildingPlanRef: "Not stated in the brochure or price list",
    locationAccessNote:
      "Accessible via the LATAR Expressway, Guthrie Corridor Expressway and North South Expressway, with Rawang, Kuang and Sungai Buloh nearby.",
    salesGallery: {
      heading: "Developer",
      name: "Adenland (Kundang) Sdn Bhd",
      address: "Oval Office Tower Damansara, Unit 3-11 & 12, Menara Permata Damansara, 685, Jln Damansara, 60000 Kuala Lumpur",
      hours: "For a show unit visit in Kundang, arrange a time with Aqil.",
      phone: "+603 7732 9612",
      wazeQuery: "Airria Plus Kundang",
    },
    specifications: [
      { group: "Structure", item: "Structure", value: "Reinforced concrete" },
      { group: "Structure", item: "Wall", value: "Concrete wall / Masonry wall" },
      { group: "Structure", item: "Roof cover", value: "Roof tiles / Metal roofing sheet" },
      { group: "Structure", item: "Roof frame", value: "Metal roof frame / Reinforced concrete frame" },
      { group: "Structure", item: "Ceiling", value: "Skim coat / Plaster ceiling" },
      { group: "Openings", item: "Windows", value: "Aluminium framed glass windows" },
      { group: "Openings", item: "Doors", value: "Timber door / Aluminium framed glass doors" },
      { group: "Openings", item: "Ironmongery", value: "Selected locksets" },
      { group: "Finishes", item: "Floor", value: "Selected tiles / Cement render" },
      { group: "Finishes", item: "Kitchen wall", value: "1500mm high selected tiles, plaster and paint" },
      { group: "Finishes", item: "Bath walls", value: "Full height selected tiles" },
      { group: "Finishes", item: "Other walls", value: "Plaster and paint" },
      { group: "Sanitary", item: "WC / Wash basins / Showers", value: "3 / 3 / 3" },
      { group: "Sanitary", item: "Tap points", value: "5" },
      { group: "Sanitary", item: "Kitchen sink", value: "1" },
      { group: "Electrical", item: "Lighting points", value: "16 (intermediate) · 17 (corner & end)" },
      { group: "Electrical", item: "13A power points", value: "11" },
      { group: "Electrical", item: "Ceiling fan points", value: "2" },
      { group: "Electrical", item: "Fibre wall socket", value: "1" },
      { group: "Electrical", item: "Distribution board", value: "1" },
      { group: "External", item: "Fencing", value: "1500mm high fence" },
    ],
    disclaimer:
      "All drawings and renderings are artist's impressions only; the photographs on this page were retouched from the developer's renders for realism and are not photographs of completed homes. Information may change without notice and is not a representation by the developer. Refer to the stamped sale and purchase agreement.",
    whatsappProjectLine: "Airria Plus terrace homes (20' x 65' to 22' x 68') in Kundang",
    dataSource: "Airria Plus Kundang brochure and Phase 3 selling price list (07/09/2026)",
    contentLastUpdated: "2026-11-24",
    featuredOrder: 1,
    // Owner, 24 Nov 2026: selling fast, for its facilities and buyers moving away from city congestion.
    spotlight: {
      label: "Hot selling",
      reasons: [
        "26 facilities around a 7 acre central lake park",
        "A calmer pace of life, away from city traffic",
        "4 bedroom terrace homes from RM672,100",
      ],
    },
    theme: { accent: "#C9D58C" },
  },
  {
    slug: "kindle-estate",
    name: "Kindle Estate",
    productName: "Parkhomes",
    productLabel: "2 Storey Townhouse · 24' x 76' to 44' x 90'",
    propertyType: "2 Storey Townhouse (multi-functional parkhomes)",
    category: "Landed",
    township: "Tasik Puteri",
    location: "Rawang",
    state: "Selangor",
    tagline: "Where life flourishes.",
    lifestyle: "A gated townhouse neighbourhood of linear parks, courtyards and rooftop decks, from RM435,680.",
    description:
      "Kindle Estate is a fully gated and guarded neighbourhood of 396 multi-functional parkhomes in Rawang, by Y&G Corporation. Each two storey townhouse block holds a lower unit and an upper unit, each with its own private entrance. Lower units open onto a terrace or private garden, upper units are crowned with a rooftop deck, and every row connects to linear parks and traffic-free park connectors. Homes face only north or south, with courtyards for daylight and cross ventilation and rockwool roof insulation to keep the upper floor cooler.",
    highlights: [
      "2 to 3 bedrooms · 2 bathrooms",
      "Built up 886 to 1,260 sq ft, plus terrace, garden or rooftop",
      "Leasehold 99 years (expiry 24/11/2093)",
      "Expected completion March 2030",
    ],
    facilities: [
      "Fully gated & guarded, 24/7",
      "Linear parks",
      "Park connectors for walking & cycling",
      "Tunnel park (underground link)",
      "Courtyard gardens",
      "The Patchwork garden pathways",
      "Private back lanes",
      "Rooftop decks (upper units)",
    ],
    // Owner's own photos from the sales gallery and show units (Google Drive "Kindle Estate Content", 17 Dec 2026).
    heroImage: { url: KE.townhouseLandscape, caption: "Townhouse row with landscaped frontage", label: "Actual photograph" },
    cardImage: { url: KE.cover, caption: "Kindle Estate Sales Gallery", label: "Actual photograph" },
    gallery: [
      { url: KE.townhouseRow, caption: "Show unit townhouse row", label: "Actual photograph", set: "exterior" },
      { url: KE.typeCFacade, caption: "Show unit Type C facade", label: "Actual photograph", set: "exterior" },
      { url: KE.townhouseLandscape, caption: "Townhouse row with landscaped frontage", label: "Actual photograph", set: "exterior" },
      { url: KE.showUnitTypeC, caption: "Show unit, Type C lower unit", label: "Show unit", set: "exterior" },
      { url: KE.showUnitEntrance, caption: "Private entrance and car porch", label: "Show unit", set: "exterior" },
      { url: KE.showVillage, caption: "Show units and rooftop glasshouse", label: "Actual photograph", set: "exterior" },
      { url: KE.entranceSign, caption: "Kindle Estate entrance wall", label: "Actual photograph", set: "exterior" },
      { url: KE.livingDining, caption: "Living and dining under the skylight", label: "Show unit", set: "interior" },
      { url: KE.kitchenIsland, caption: "Kitchen island and dining", label: "Show unit", set: "interior" },
      { url: KE.livingColour, caption: "Living room, styled", label: "Show unit", set: "interior" },
      { url: KE.studyNook, caption: "Flexible work and study area", label: "Show unit", set: "interior" },
      { url: KE.rooftopTerrace, caption: "Rooftop terrace", label: "Show unit", set: "interior" },
      { url: KE.cover, caption: "Kindle Estate Sales Gallery", label: "Actual photograph", set: "facilities" },
      { url: KE.salesGallerySide, caption: "Sales gallery glasshouse", label: "Actual photograph", set: "facilities" },
      { url: KE.pondGarden, caption: "Water garden at the sales gallery", label: "Actual photograph", set: "facilities" },
      { url: KE.gardenWalkway, caption: "Garden walkway", label: "Actual photograph", set: "facilities" },
      { url: KE.parkPavilion, caption: "Park pavilion and lawn", label: "Actual photograph", set: "facilities" },
    ],
    lotSize: "24' x 76' to 44' x 90'",
    builtUpMin: 886,
    builtUpMax: 1260,
    totalUnits: 396,
    bedrooms: 3,
    bathrooms: 2,
    priceMin: 435680,
    priceMax: 631680,
    showPrice: true,
    priceRangeLabel: "Permit price range",
    priceNote:
      "Minimum and maximum selling prices as stated in the advertisement and sales permit details on the developer's website (Type C from RM435,680, Type B1 from RM525,280, Types A1 to A6 up to RM631,680). Bumiputera discount and current packages are not stated there; confirm the unit price with the consultant.",
    priceSource: "kindle-estate.com.my, permit details (Advertisement & Sales Permit 30752-1/02-2029/0157(N)-(S))",
    priceLastVerified: "2026-12-17",
    bumiputraDiscount: "Not stated on the developer's website, confirm with the consultant",
    salesStatus: "Selling, availability to be confirmed with consultant",
    expectedCompletion: "March 2030 (48 months)",
    landTenure: "Leasehold, 99 years (expiry 24/11/2093)",
    landEncumbrances: "Alliance Bank Malaysia Berhad",
    restrictionOfInterest: "The land cannot be transferred, leased or charged except with the consent of the State Authority",
    developerBrand: "Y&G Corporation",
    developerEntity: "Maha Harapan Sdn Bhd (201401023489 / 1099576-T), wholly owned by Y&G Corporation Bhd",
    developerLicense: "30752/04-2029/0094(A) · valid 29/04/2024 to 28/04/2029",
    advertisingPermit: "30752-1/02-2029/0157(N)-(S)",
    advertisingPermitValidity: "27/02/2026 to 26/02/2029",
    approvingAuthority: "Majlis Perbandaran Selayang (MPS)",
    buildingPlanRef: "BIL(26)DLM.MPS 3/2-1371/2952(PB(A))F1B",
    locationAccessNote:
      "Accessible via the North South Expressway, LATAR Expressway and Guthrie Corridor Expressway, about 6 km from AEON Rawang and Anggun City.",
    salesGallery: {
      name: "Kindle Estate Sales Gallery",
      address: "Kindle Estate, Rawang, Selangor",
      hours: "Opening hours are not stated on the developer's website. Arrange a show unit visit with Aqil.",
      phone: "+6019 274 9588",
      wazeQuery: "Kindle Estate Sales Gallery",
    },
    specifications: [
      { group: "Sustainability", item: "Certification", value: "GreenRE Bronze (provisional)" },
      { group: "Sustainability", item: "Roof insulation", value: "Rockwool on roof surfaces (developer states approx. 25% less heat to the first floor)" },
      { group: "Sustainability", item: "Orientation", value: "North and south facing units only" },
      { group: "Sustainability", item: "Ventilation", value: "Courtyard design for daylight and cross ventilation" },
      { group: "Sustainability", item: "Paint", value: "Low VOC paint" },
      { group: "Sustainability", item: "Concrete", value: "Green concrete" },
      { group: "External", item: "Security", value: "Fully gated and guarded, 24/7 surveillance" },
      { group: "External", item: "Entrances", value: "Separate private entrance for each unit" },
      { group: "External", item: "Rooftop", value: "Multi-purpose rooftop deck (upper units)" },
    ],
    disclaimer:
      "Photographs on this page were taken by Aqil at the Kindle Estate sales gallery and show units; show unit furnishing, décor and landscaping are for display and are not included in the sale. Floor plans are the developer's, linked from kindle-estate.com.my. Information may change and is not a representation by the developer; refer to the sale and purchase agreement. Iklan ini telah diluluskan oleh Jabatan Perumahan Negara; maklumat pemajuan boleh disemak di portal teduh.kpkt.gov.my.",
    whatsappProjectLine: "Kindle Estate townhouse parkhomes in Rawang",
    dataSource: "kindle-estate.com.my (residences, floor plans and permit details, checked 17/12/2026)",
    contentLastUpdated: "2026-12-17",
    featuredOrder: 4,
    theme: { accent: "#B6DAA3" },
  },
];
