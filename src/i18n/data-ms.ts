import type { FAQ, GalleryImage, Project, UnitType, WhatsAppContext } from "@/data/types";

/**
 * Bahasa Melayu content for the developments. Facts, figures, permit numbers and brand or product names
 * stay exactly as in the developer documents; only the wording around them is written in Malay.
 */

type ProjectText = Partial<
  Pick<
    Project,
    | "productLabel"
    | "propertyType"
    | "tagline"
    | "lifestyle"
    | "description"
    | "highlights"
    | "facilities"
    | "totalUnitsLabel"
    | "priceRangeLabel"
    | "priceNote"
    | "priceSource"
    | "bumiputraDiscount"
    | "salesStatus"
    | "expectedCompletion"
    | "landTenure"
    | "restrictionOfInterest"
    | "developerLicense"
    | "advertisingPermit"
    | "advertisingPermitValidity"
    | "approvingAuthority"
    | "buildingPlanRef"
    | "locationAccessNote"
    | "disclaimer"
    | "whatsappProjectLine"
    | "dataSource"
    | "spotlight"
  >
> & { salesGallery?: Partial<Project["salesGallery"]> };

const NS = "Tidak dinyatakan dalam brosur atau senarai harga";
const RESTRICTION = "Tanah boleh dipindah milik, dipajak atau dicagarkan dengan kelulusan terlebih dahulu daripada Pihak Berkuasa Negeri";
const EG_ACCESS = "Mudah dihubungi melalui Lebuhraya LATAR, Guthrie Corridor Expressway (GCE) dan Lebuhraya DASH.";
const EG_HOURS = "Isnin hingga Jumaat, 9 pagi hingga 6 petang · Hujung minggu dan cuti umum, 10 pagi hingga 6 petang";
const EG_DISTRICT =
  "Terletak di kawasan yang sedang pesat membangun di barat laut Lembah Klang, Eco Grandeur mudah dihubungi melalui Lebuhraya LATAR, Guthrie Corridor Expressway dan Lebuhraya DASH.";
const DISCLAIMER_BASE =
  "Semua ilustrasi, lukisan seni dan gambar adalah gambaran artis semata-mata. Pelan, susun atur, spesifikasi dan maklumat tertakluk kepada perubahan dan tidak membentuk sebarang tawaran atau kontrak. Sila rujuk perjanjian jual beli bagi unit sebenar yang dibeli.";
const CONFIRM_UNIT = "Harga setiap unit dan pakej semasa perlu disahkan dengan perunding.";

export const PROJECTS_MS: Record<string, ProjectText> = {
  "wellington-garden-terrace": {
    productLabel: "Rumah Teres Dua Tingkat · 18' x 65'",
    propertyType: "Rumah Teres Dua Tingkat",
    tagline: "Pulang ke rumah yang dikelilingi landskap menghijau.",
    lifestyle: "Kediaman kontemporari dengan ruang keluarga yang luas, dalam perbandaran premium yang sudah mantap.",
    description: `Dengan fasad yang elegan dan menarik perhatian, rumah teres di Wellington Garden direka luas dan tersusun untuk mereka yang menghargai perkara penting dalam hidup. ${EG_DISTRICT}`,
    highlights: [
      "4 bilik tidur · 3 bilik air",
      "Keluasan binaan 1,469 hingga 1,694 sq ft (mengikut butiran permit)",
      "Pajakan 99 tahun (tamat 16/06/2121)",
      "Jangkaan siap November 2026",
      "Pakej semasa: dari sekitar RM580k, rebat sehingga RM50k",
    ],
    priceRangeLabel: "Julat harga permit",
    priceNote: `Harga minimum dan maksimum seperti yang dinyatakan dalam butiran permit iklan bagi fasa P2F-2 dan P2F-4 (Jenis T1 hingga T5), sebelum pakej. Dengan promosi semasa (Disember 2026), harga bermula dari sekitar RM580k, dengan rebat sehingga RM50k. Lot tengah: Bumiputera 15% + RM20,000, bukan Bumiputera 10% + RM20,000. Lot sudut: Bumiputera 12% + bantuan ansuran RM45,000, bukan Bumiputera 9% + bantuan ansuran RM26,000, kedua-duanya dengan yuran penyelenggaraan RM4,200. Lot hujung: Bumiputera 12% + bantuan ansuran RM43,000, bukan Bumiputera 9% + bantuan ansuran RM24,000, kedua-duanya dengan yuran penyelenggaraan RM4,200. Baris terpilih (semua jenis lot): Bumiputera 15% + RM50,000, bukan Bumiputera 10% + RM50,000. ${CONFIRM_UNIT}`,
    priceSource: "Brosur digital pemaju (Permit Iklan & Jualan 14505-7/10-2027/0781(R)-(S)); promosi EcoWorld, Disember 2026",
    bumiputraDiscount: "12% hingga 15% untuk Bumiputera, 9% hingga 10% untuk bukan Bumiputera (pakej semasa)",
    salesStatus: "Sedang dijual, status unit perlu disahkan dengan perunding",
    landTenure: "Pajakan, 99 tahun (tamat 16/06/2121)",
    restrictionOfInterest: RESTRICTION,
    developerLicense: "14505/09-2028/1134(R) · sah 21/09/2023 hingga 20/09/2028",
    advertisingPermitValidity: "05/10/2026 hingga 04/10/2027",
    locationAccessNote: EG_ACCESS,
    salesGallery: { hours: EG_HOURS },
    disclaimer: `${DISCLAIMER_BASE} Iklan ini telah diluluskan oleh Jabatan Perumahan Negara.`,
    whatsappProjectLine: "Wellington Garden Terrace Homes (18' x 65') di Eco Grandeur, Bandar Puncak Alam",
    dataSource: "Brosur digital EG Wellington Garden Terrace Home",
  },
  "wellington-garden-homes": {
    productLabel: "Garden Home Dua Tingkat · 24' x 55'",
    propertyType: "Garden Home Dua Tingkat",
    tagline: "Nikmati hidup yang tenang dalam persekitaran yang selamat dan menghijau.",
    lifestyle: "Lebih ruang untuk keluarga berkembang, dalam konsep kediaman berinspirasikan taman.",
    description: `Wellington Garden memperkenalkan generasi baharu Garden Home yang cantik dan tersusun. Dengan empat bilik tidur, rumah ini menawarkan ruang yang cukup untuk keperluan keluarga anda. ${EG_DISTRICT}`,
    highlights: [
      "4 bilik tidur · 3 bilik air",
      "Keluasan binaan 1,651 hingga 1,700 sq ft",
      "Jenis G1 hingga G4, lot sudut/hujung dan lot tengah",
      "Jangkaan siap November 2026",
      "Pakej semasa: dari sekitar RM680k, rebat sehingga RM90k",
    ],
    priceRangeLabel: "Julat harga permit",
    priceNote: `Julat ini menggabungkan butiran permit P2F-1 (RM990,000 hingga RM1,230,000; 174 unit) dan P2F-3 (RM976,800 hingga RM1,252,800; 126 unit), sebelum pakej. Dengan promosi semasa (Disember 2026), harga bermula dari sekitar RM680k, dengan rebat sehingga RM90k. Pakej: Bumiputera 15% + RM45,000 + MOT percuma atau RM20,000; bukan Bumiputera 10% + RM45,000 + MOT percuma atau RM20,000. Baris terpilih dibuka secara siapa cepat dia dapat untuk pembeli yang sedia menandatangani SPA (pinjaman lulus atau tunai). ${CONFIRM_UNIT}`,
    priceSource: "Brosur pemaju (Permit Iklan & Jualan 14505-7/10-2027/0781(R)-(S)); promosi EcoWorld, Disember 2026",
    bumiputraDiscount: "15% untuk Bumiputera, 10% untuk bukan Bumiputera (pakej semasa)",
    salesStatus: "Sedang dijual, baris terpilih dibuka sekarang secara siapa cepat dia dapat",
    landTenure: "99 tahun (tamat 16/06/2121)",
    restrictionOfInterest: RESTRICTION,
    developerLicense: "14505/09-2028/1134(A) · sah 21/09/2023 hingga 20/09/2028",
    advertisingPermitValidity: "05/10/2026 hingga 04/10/2027",
    locationAccessNote: EG_ACCESS,
    salesGallery: { hours: EG_HOURS },
    disclaimer: `${DISCLAIMER_BASE} Iklan ini telah diluluskan oleh Jabatan Perumahan Negara.`,
    whatsappProjectLine: "Wellington Garden Garden Homes (24' x 55') di Eco Grandeur, Bandar Puncak Alam",
    dataSource: "Brosur EG Wellington Garden Home",
  },
  "airria-plus": {
    productLabel: "Rumah Teres Dua Tingkat · 20' x 65' hingga 22' x 68'",
    propertyType: "Rumah Teres Dua Tingkat",
    tagline: "Nostalgia dalam rekaan moden. Hidup yang kembali tenang.",
    lifestyle: "Hidup dengan rentak sendiri di tepi taman tasik 7 ekar dengan 26 kemudahan, jauh dari kesesakan bandar.",
    description:
      "Airria Plus ialah projek kediaman seluas 59 ekar di Kundang, dirancang mengelilingi taman tasik pusat seluas 7 ekar. Rumah teres dua tingkatnya menggabungkan fasad moden yang kemas dengan rentak hidup yang lebih tenang: berjalan petang di tepi tasik, anak-anak bermain di luar, keluarga sentiasa dekat. Setiap jenis rumah mempunyai empat bilik tidur dan tiga bilik air, termasuk bilik tidur di tingkat bawah dan ruang belajar di tingkat atas, dan penduduk berkongsi clubhouse di tepi tasik.",
    highlights: [
      "4 bilik tidur · 3 bilik air bagi setiap jenis",
      "Keluasan binaan 2,046 hingga 2,443 sq ft",
      "Projek 59 ekar dengan taman tasik pusat 7 ekar",
      "Senarai harga Fasa 3: 156 lot, dari RM672,100",
    ],
    facilities: [
      "Clubhouse dengan gimnasium",
      "Gelanggang badminton",
      "Kolam renang 25m & kolam kanak-kanak",
      "Taman tasik pusat 7 ekar",
      "Rumah pokok & denai hutan",
      "Trek jogging & berbasikal 1km",
      "Amfiteater",
      "Taman permainan kanak-kanak",
      "Gim luar",
      "Tapak BBQ",
      "Gelanggang sukan pelbagai guna",
      "Taman rempah komuniti",
      "Tadika",
      "Surau",
      "Kafe",
      "Pondok pengawal",
    ],
    totalUnitsLabel: "156 lot dalam senarai harga Fasa 3 (Blok 24, 25, 31 hingga 35, 37 hingga 43)",
    priceRangeLabel: "Julat harga Fasa 3",
    priceNote:
      "Harga jualan bersih daripada senarai harga Fasa 3 pemaju bertarikh 7 September 2026. Lot yang dikhaskan untuk pembeli Bumiputera menerima diskaun 7% daripada harga kasar SPA, dan harga bersih selepas diskaun itulah yang dipaparkan. Harga, pakej dan status unit boleh berubah, jadi sahkan unit dengan perunding sebelum membuat keputusan.",
    priceSource: "Senarai harga jualan Fasa 3 Adenland Airria Plus (07/09/2026)",
    bumiputraDiscount: "7% bagi lot Bumiputera (71 daripada 156 lot Fasa 3)",
    salesStatus: "Fasa 3 sedang dijual, status unit perlu disahkan dengan perunding",
    expectedCompletion: "Akan disahkan",
    landTenure: NS,
    restrictionOfInterest: NS,
    developerLicense: NS,
    advertisingPermit: NS,
    advertisingPermitValidity: NS,
    approvingAuthority: NS,
    buildingPlanRef: NS,
    locationAccessNote:
      "Mudah dihubungi melalui Lebuhraya LATAR, Guthrie Corridor Expressway dan Lebuhraya Utara-Selatan, berhampiran Rawang, Kuang dan Sungai Buloh.",
    salesGallery: { heading: "Pemaju", hours: "Untuk lawatan show unit di Kundang, atur masa dengan Aqil." },
    disclaimer:
      "Semua lukisan dan gambaran adalah gambaran artis semata-mata; gambar di halaman ini diolah daripada render pemaju supaya kelihatan lebih realistik dan bukan gambar rumah yang telah siap. Maklumat boleh berubah tanpa notis dan bukan representasi pemaju. Sila rujuk perjanjian jual beli yang telah disetemkan.",
    whatsappProjectLine: "rumah teres Airria Plus (20' x 65' hingga 22' x 68') di Kundang",
    dataSource: "Brosur Airria Plus Kundang dan senarai harga jualan Fasa 3 (07/09/2026)",
    spotlight: {
      label: "Laris",
      reasons: [
        "26 kemudahan mengelilingi taman tasik pusat 7 ekar",
        "Rentak hidup lebih tenang, jauh dari kesesakan bandar",
        "Rumah teres 4 bilik tidur dari RM672,100",
      ],
    },
  },
  "kindle-estate": {
    productLabel: "Rumah Bandar 2 Tingkat · 24' x 76' hingga 44' x 90'",
    propertyType: "Rumah Bandar 2 Tingkat (parkhome pelbagai guna)",
    tagline: "Di sini kehidupan berkembang.",
    lifestyle: "Kejiranan townhouse berpagar dengan taman linear, courtyard dan dek bumbung, dari RM435,680.",
    description:
      "Kindle Estate ialah kejiranan berpagar dan berpengawal sepenuhnya dengan 396 parkhome pelbagai guna di Rawang, oleh Y&G Corporation. Setiap blok townhouse dua tingkat menempatkan satu unit bawah dan satu unit atas, masing-masing dengan pintu masuk persendirian. Unit bawah dibuka ke teres atau taman persendirian, unit atas pula dilengkapi dek bumbung, dan setiap deretan rumah bersambung dengan taman linear serta laluan taman bebas kenderaan. Rumah hanya menghadap utara atau selatan, dengan courtyard untuk cahaya semula jadi dan pengudaraan silang, serta penebat rockwool pada bumbung supaya tingkat atas lebih sejuk.",
    highlights: [
      "2 hingga 3 bilik tidur · 2 bilik air",
      "Keluasan binaan 886 hingga 1,260 sq ft, berserta teres, taman atau dek bumbung",
      "Pajakan 99 tahun (tamat 24/11/2093)",
      "Jangkaan siap Mac 2030",
    ],
    facilities: [
      "Berpagar & berpengawal, 24/7",
      "Taman linear",
      "Laluan taman untuk berjalan & berbasikal",
      "Taman terowong (laluan bawah tanah)",
      "Taman courtyard",
      "Laluan taman The Patchwork",
      "Lorong belakang persendirian",
      "Dek bumbung (unit atas)",
    ],
    priceRangeLabel: "Julat harga permit",
    priceNote:
      "Harga jualan minimum dan maksimum seperti yang dinyatakan dalam butiran permit iklan dan jualan di laman web pemaju (Jenis C dari RM435,680, Jenis B1 dari RM525,280, Jenis A1 hingga A6 sehingga RM631,680). Diskaun Bumiputera dan pakej semasa tidak dinyatakan; sahkan harga unit dengan perunding.",
    priceSource: "kindle-estate.com.my, butiran permit (Permit Iklan & Jualan 30752-1/02-2029/0157(N)-(S))",
    bumiputraDiscount: "Tidak dinyatakan di laman web pemaju, sahkan dengan perunding",
    salesStatus: "Sedang dijual, status unit perlu disahkan dengan perunding",
    expectedCompletion: "Mac 2030 (48 bulan)",
    landTenure: "Pajakan, 99 tahun (tamat 24/11/2093)",
    restrictionOfInterest: "Tanah tidak boleh dipindah milik, dipajak atau dicagarkan kecuali dengan persetujuan Pihak Berkuasa Negeri",
    developerLicense: "30752/04-2029/0094(A) · sah 29/04/2024 hingga 28/04/2029",
    advertisingPermitValidity: "27/02/2026 hingga 26/02/2029",
    locationAccessNote:
      "Mudah dihubungi melalui Lebuhraya Utara-Selatan, Lebuhraya LATAR dan Guthrie Corridor Expressway, kira-kira 6 km dari AEON Rawang dan Anggun City.",
    salesGallery: { hours: "Waktu operasi tidak dinyatakan di laman web pemaju. Atur lawatan show unit dengan Aqil." },
    disclaimer:
      "Gambar di halaman ini dirakam oleh Aqil di galeri jualan dan show unit Kindle Estate; perabot, hiasan dan landskap show unit adalah untuk paparan sahaja dan tidak termasuk dalam jualan. Pelan lantai adalah milik pemaju, dipautkan dari kindle-estate.com.my. Maklumat boleh berubah dan bukan representasi pemaju; sila rujuk perjanjian jual beli. Iklan ini telah diluluskan oleh Jabatan Perumahan Negara; maklumat pemajuan boleh disemak di portal teduh.kpkt.gov.my.",
    whatsappProjectLine: "parkhome townhouse Kindle Estate di Rawang",
    dataSource: "kindle-estate.com.my (kediaman, pelan lantai dan butiran permit, disemak 17/12/2026)",
  },
};

/** Image captions (place and product names stay as they are) */
export const CAPTIONS_MS: Record<string, string> = {
  "Terrace Homes, Types T2 & T5": "Terrace Homes, Jenis T2 & T5",
  "Terrace home at dusk": "Rumah teres waktu senja",
  "Garden homes with driveways, at dusk": "Garden home dengan laluan kereta, waktu senja",
  "Garden home facade at sunset": "Fasad garden home waktu senja",
  "Playground and park walkway at dusk": "Taman permainan dan laluan taman waktu senja",
  "Event lawn and hall at sunset": "Laman acara dan dewan waktu senja",
  "Clubhouse and pool at dusk": "Kelab dan kolam renang waktu senja",
  "Garden Home 24' x 55' (semi detached)": "Garden Home 24' x 55' (Semi-D)",
  "Double storey terrace homes": "Rumah teres dua tingkat",
  "Clubhouse and infinity pool by the central lake": "Clubhouse dan infinity pool di tepi tasik pusat",
  "Central lake park and amphitheatre deck": "Taman tasik pusat dan dek amfiteater",
  "Tree house overlooking the lake": "Rumah pokok menghadap tasik",
  "Kids playground at the clubhouse": "Taman permainan kanak-kanak di clubhouse",
  "Aerial view of the 59 acre development": "Pandangan udara projek seluas 59 ekar",
  "Stargazer's Gazebo, Wellington Garden": "Stargazer's Gazebo, Wellington Garden",
  "Double storey facade, styled": "Fasad rumah dua tingkat, digayakan",
  "Garden home facade and driveway, styled": "Fasad garden home dan laluan kereta, digayakan",
  "Gazebo lawn at sunset": "Laman gazebo waktu senja",
  "Lakeside walkway": "Laluan pejalan kaki tepi tasik",
  "Guarded entrance": "Pintu masuk berpengawal",
  "Living room styling idea": "Idea hiasan ruang tamu",
  "Dining and dry kitchen styling idea": "Idea hiasan ruang makan dan dapur kering",
  "Ground floor bedroom styling idea": "Idea hiasan bilik tidur tingkat bawah",
  "Show unit townhouse row": "Deretan townhouse show unit",
  "Show unit Type C facade": "Fasad show unit Jenis C",
  "Townhouse row with landscaped frontage": "Deretan townhouse dengan landskap hadapan",
  "Show unit, Type C lower unit": "Show unit, unit bawah Jenis C",
  "Private entrance and car porch": "Pintu masuk persendirian dan porch kereta",
  "Show units and rooftop glasshouse": "Show unit dan rumah kaca di bumbung",
  "Kindle Estate entrance wall": "Dinding pintu masuk Kindle Estate",
  "Living and dining under the skylight": "Ruang tamu dan makan di bawah skylight",
  "Kitchen island and dining": "Kitchen island dan ruang makan",
  "Living room, styled": "Ruang tamu, digayakan",
  "Flexible work and study area": "Ruang kerja dan belajar fleksibel",
  "Rooftop terrace": "Teres bumbung",
  "Kindle Estate Sales Gallery": "Galeri Jualan Kindle Estate",
  "Sales gallery glasshouse": "Galeri jualan berdinding kaca",
  "Water garden at the sales gallery": "Taman air di galeri jualan",
  "Garden walkway": "Laluan taman",
  "Park pavilion and lawn": "Pavilion taman dan laman rumput",
};

/** Virtual tour names */
export const TOUR_NAMES_MS: Record<string, string> = {
  "Show units, Types G2 & T3": "Show unit, Jenis G2 & T3",
  "Move-In Easy furnished homes, Types G1, G3 & G4": "Rumah berperabot Move-In Easy, Jenis G1, G3 & G4",
  "Terrace Home, Type T2": "Terrace Home, Jenis T2",
  "Terrace Home, Type T3": "Terrace Home, Jenis T3",
  "Garden Home, Type G3": "Garden Home, Jenis G3",
  "Garden Home, Type G4": "Garden Home, Jenis G4",
  "Garden Home show units": "Show unit Garden Home",
};

export const SPEC_ITEMS_MS: Record<string, string> = {
  Structure: "Struktur",
  Wall: "Dinding",
  "Roof cover": "Penutup bumbung",
  "Roof frame": "Kerangka bumbung",
  Ceiling: "Siling",
  Windows: "Tingkap",
  "Main entrance": "Pintu utama",
  Doors: "Pintu",
  Ironmongery: "Kelengkapan besi",
  Floor: "Lantai",
  "Ground floor (living/dining/kitchen/bedroom)": "Tingkat bawah (ruang tamu/makan/dapur/bilik tidur)",
  "Ground floor (living/dining/kitchen/leisure/bedroom)": "Tingkat bawah (ruang tamu/makan/dapur/rehat/bilik tidur)",
  "First floor bedrooms": "Bilik tidur tingkat atas",
  "Kitchen wall": "Dinding dapur",
  "Bath wall": "Dinding bilik air",
  "Bath walls": "Dinding bilik air",
  "Master bath wall": "Dinding bilik air utama",
  "Other walls": "Dinding lain",
  "WC / Wash basins / Showers": "Tandas / Sinki basuh tangan / Pancuran",
  "Tap points": "Titik paip",
  "Kitchen sink": "Sinki dapur",
  "Air conditioner points": "Titik penghawa dingin",
  "Water heater points": "Titik pemanas air",
  "Fiber wall socket": "Soket dinding gentian optik",
  "Fibre wall socket": "Soket dinding gentian optik",
  "Data point": "Titik data",
  "Lighting points": "Titik lampu",
  "13A power points": "Soket kuasa 13A",
  "Ceiling fan points": "Titik kipas siling",
  "Distribution board": "Papan agihan",
  Fencing: "Pagar",
  Turfing: "Rumput",
  Certification: "Pensijilan",
  "Roof insulation": "Penebat bumbung",
  Orientation: "Orientasi",
  Ventilation: "Pengudaraan",
  Paint: "Cat",
  Concrete: "Konkrit",
  Security: "Keselamatan",
  Entrances: "Pintu masuk",
  Rooftop: "Bumbung",
};

export const SPEC_VALUES_MS: Record<string, string> = {
  "Reinforced Concrete": "Konkrit bertetulang",
  "Reinforced concrete": "Konkrit bertetulang",
  "Brickworks / Reinforced Concrete": "Kerja bata / Konkrit bertetulang",
  Brickwork: "Kerja bata",
  "Roof Tiles / Concrete Slab / Metal Deck": "Jubin bumbung / Papak konkrit / Dek logam",
  "Roof Tiles / Concrete Slab / Metal Deck Roofing": "Jubin bumbung / Papak konkrit / Bumbung dek logam",
  "Concrete Slab / Plaster Ceiling": "Papak konkrit / Siling plaster",
  "Aluminium Framed Glass Casement / Top Hung / Fixed Glass": "Tingkap kaca berbingkai aluminium jenis casement / top hung / kaca tetap",
  "Aluminium Framed Glass Window": "Tingkap kaca berbingkai aluminium",
  "Aluminium framed glass windows": "Tingkap kaca berbingkai aluminium",
  "Solid Core Door": "Pintu solid core",
  "Porcelain Tiles": "Jubin porselin",
  "Ceramic Tiles": "Jubin seramik",
  "Laminated Timber": "Lantai kayu laminasi",
  "Laminated Timber Flooring": "Lantai kayu laminasi",
  "1500mm High Ceramic Wall Tiles / Plaster & Paint": "Jubin dinding seramik setinggi 1500mm / Plaster & cat",
  "2700mm High Ceramic Tiles / Plaster & Paint": "Jubin seramik setinggi 2700mm / Plaster & cat",
  "2700mm High Ceramic & Porcelain Wall Tiles": "Jubin dinding seramik & porselin setinggi 2700mm",
  "Brick Wall and Metal Grille": "Dinding bata dan gril logam",
  "Brickwall & Metal Grille": "Dinding bata & gril logam",
  Provided: "Disediakan",
  "Concrete wall / Masonry wall": "Dinding konkrit / Dinding batu",
  "Roof tiles / Metal roofing sheet": "Jubin bumbung / Kepingan bumbung logam",
  "Metal roof frame / Reinforced concrete frame": "Kerangka bumbung logam / Kerangka konkrit bertetulang",
  "Skim coat / Plaster ceiling": "Skim coat / Siling plaster",
  "Timber door / Aluminium framed glass doors": "Pintu kayu / Pintu kaca berbingkai aluminium",
  "Selected locksets": "Set kunci pilihan",
  "Selected tiles / Cement render": "Jubin pilihan / Lepa simen",
  "1500mm high selected tiles, plaster and paint": "Jubin pilihan setinggi 1500mm, plaster dan cat",
  "Full height selected tiles": "Jubin pilihan setinggi siling",
  "Plaster and paint": "Plaster dan cat",
  "16 (intermediate) · 17 (corner & end)": "16 (lot tengah) · 17 (lot sudut & hujung)",
  "1500mm high fence": "Pagar setinggi 1500mm",
  "GreenRE Bronze (provisional)": "GreenRE Bronze (sementara)",
  "Rockwool on roof surfaces (developer states approx. 25% less heat to the first floor)": "Rockwool pada permukaan bumbung (pemaju menyatakan kira-kira 25% kurang haba ke tingkat atas)",
  "North and south facing units only": "Unit menghadap utara dan selatan sahaja",
  "Courtyard design for daylight and cross ventilation": "Reka bentuk courtyard untuk cahaya semula jadi dan pengudaraan silang",
  "Low VOC paint": "Cat rendah VOC",
  "Green concrete": "Konkrit hijau",
  "Fully gated and guarded, 24/7 surveillance": "Berpagar dan berpengawal sepenuhnya, pemantauan 24/7",
  "Separate private entrance for each unit": "Pintu masuk persendirian bagi setiap unit",
  "Multi-purpose rooftop deck (upper units)": "Dek bumbung pelbagai guna (unit atas)",
};

export function captionMs(img: GalleryImage): GalleryImage {
  return { ...img, caption: CAPTIONS_MS[img.caption] ?? img.caption };
}

/* Unit types */

const KEY_SPACES_MS: Record<string, string> = {
  "Ground floor Bedroom 3 with Bath 2": "Bilik tidur 3 dengan bilik air 2 di tingkat bawah",
  "Ground floor Bedroom 4 with Bath 3": "Bilik tidur 4 dengan bilik air 3 di tingkat bawah",
  "Ground floor Bedroom 4": "Bilik tidur 4 di tingkat bawah",
  "First floor study area": "Ruang belajar di tingkat atas",
  "First floor family area": "Ruang keluarga di tingkat atas",
  "Ground floor leisure area": "Ruang rehat di tingkat bawah",
  "Master bedroom with balcony": "Bilik tidur utama dengan balkoni",
  "Living, dining & kitchen": "Ruang tamu, ruang makan & dapur",
  "Living & dining": "Ruang tamu & ruang makan",
  "Kitchen & yard": "Dapur & ruang ampaian",
  "Yard & store": "Ruang ampaian & stor",
  Yard: "Ruang ampaian",
  Store: "Stor",
  Kitchen: "Dapur",
  "Four bedrooms": "Empat bilik tidur",
  "Car porch": "Porch kereta",
  "Corner / end lot": "Lot sudut / hujung",
  "Double volume void": "Ruang double volume",
  "Side patio": "Patio sisi",
  Courtyard: "Courtyard",
  Terrace: "Teres",
  "Direct access to linear park": "Akses terus ke taman linear",
  "Two car porch spaces": "Dua petak porch kereta",
  Airwell: "Ruang udara (airwell)",
  "Rooftop terrace": "Teres bumbung",
  Laundry: "Ruang dobi",
  "Flexible work / study area": "Ruang kerja / belajar fleksibel",
  "Private garden": "Taman persendirian",
  "Direct access to tunnel park and linear park": "Akses terus ke taman terowong dan taman linear",
  Balcony: "Balkoni",
  "Located above the tunnel park": "Terletak di atas taman terowong",
  "Ground floor bedroom": "Bilik tidur di tingkat bawah",
};

const WT_MS = "Dilukis semula daripada brosur EcoWorld Wellington Garden supaya lebih jelas.";
const WG_MS = "Bukan mengikut skala. Dilukis semula daripada brosur EcoWorld Wellington Garden supaya lebih jelas; rujuk kit jualan pemaju untuk susun atur muktamad.";
const AP_MS = "Bukan mengikut skala. Diambil daripada brosur Airria Plus; rujuk kit jualan pemaju dan SPA untuk susun atur muktamad.";
const AP_AVAIL = "Status unit perlu disahkan dengan perunding.";
const KE_MS = "Bukan mengikut skala. Pelan lantai pemaju, dipautkan dari kindle-estate.com.my; rujuk SPA untuk susun atur muktamad.";
const KE_AVAIL_MS = "Julat harga permit bagi kumpulan jenis ini. Harga unit dan status unit perlu disahkan dengan perunding.";
const KE_STOREYS_MS: Record<string, string> = {
  "Lower unit (ground floor)": "Unit bawah (tingkat bawah)",
  "Upper unit (first floor + rooftop)": "Unit atas (tingkat atas + bumbung)",
  "Upper unit (first floor)": "Unit atas (tingkat atas)",
};
const keText = (ids: string[]) =>
  Object.fromEntries(ids.map((id) => [id, { floorPlanNote: KE_MS, availabilityNote: KE_AVAIL_MS }]));

const UNIT_TEXT_MS: Record<string, { floorPlanNote: string; availabilityNote?: string }> = {
  ...keText(["ke-a1", "ke-b1", "ke-a2", "ke-a3", "ke-b2", "ke-b3", "ke-a4", "ke-b4", "ke-a5", "ke-a6", "ke-b6", "ke-c", "ke-d", "ke-e"]),
  "ke-b5": {
    floorPlanNote: KE_MS,
    availabilityNote: "Jenis B5 tidak disenaraikan secara berasingan dalam butiran harga permit. Harga dan status unit perlu disahkan dengan perunding.",
  },
  "wt-t2": { floorPlanNote: `Bukan mengikut skala. Brosur menunjukkan pelan ini untuk Jenis T2 & T5. ${WT_MS}` },
  "wt-t3": { floorPlanNote: `Bukan mengikut skala. Brosur menunjukkan pelan ini untuk Jenis T3 & T5. ${WT_MS}` },
  "wt-t5": {
    floorPlanNote:
      "Bukan mengikut skala. Brosur menunjukkan T5 bersama susun atur T2/T3; pelan yang dipaparkan ialah susun atur T2 & T5 yang dikongsi. Sahkan susun atur sebenar dengan galeri jualan.",
  },
  "wg-g1": { floorPlanNote: WG_MS },
  "wg-g2": { floorPlanNote: WG_MS },
  "wg-g3": { floorPlanNote: WG_MS },
  "wg-g4": { floorPlanNote: WG_MS },
  "ap-a1": {
    floorPlanNote: `${AP_MS} Brosur menunjukkan Jenis A1; sahkan susun atur A2 hingga A6 dengan perunding.`,
    availabilityNote: `Harga bersih bagi 91 lot Jenis A dalam senarai harga Fasa 3 (7 Sep 2026). ${AP_AVAIL}`,
  },
  "ap-b1": {
    floorPlanNote: `${AP_MS} Brosur menunjukkan Jenis B1; sahkan susun atur B2 hingga B6 dengan perunding.`,
    availabilityNote: `Harga bersih bagi 55 lot Jenis B dalam senarai harga Fasa 3 (7 Sep 2026). ${AP_AVAIL}`,
  },
  "ap-c1": {
    floorPlanNote: `${AP_MS} Brosur menunjukkan Jenis C1; sahkan susun atur C2 dengan perunding.`,
    availabilityNote: `Harga bersih bagi 4 lot sudut Jenis C dalam senarai harga Fasa 3 (7 Sep 2026). ${AP_AVAIL}`,
  },
  "ap-d1": {
    floorPlanNote: `${AP_MS} Brosur menunjukkan Jenis D1; sahkan susun atur D2 dengan perunding.`,
    availabilityNote: `Harga bersih bagi 6 lot Jenis D dalam senarai harga Fasa 3 (7 Sep 2026). Keluasan tanah 2,852 hingga 4,370 sq ft. ${AP_AVAIL}`,
  },
};

const AVAILABILITY_MS: Record<string, string> = {
  "Availability requires consultant confirmation.": "Status unit perlu disahkan oleh perunding.",
  "Availability and pricing must be reconfirmed with the developer.": "Status unit dan harga perlu disahkan semula dengan pemaju.",
};

/** "Intermediate (A1, A2), from RM672,100" -> "Lot tengah (A1, A2), dari RM672,100" */
function positionMs(s: string) {
  return s
    .replace(/^Corner \/ End lot/, "Lot sudut / hujung")
    .replace(/^Corner \/ End/, "Lot sudut / hujung")
    .replace(/^End lot with extra land/, "Lot hujung dengan tanah lebihan")
    .replace(/^End lot/, "Lot hujung")
    .replace(/^Corner/, "Lot sudut")
    .replace(/^Intermediate/, "Lot tengah")
    .replace(", main parcel (built up)", ", petak utama (keluasan binaan)")
    .replace("Accessory parcel (outdoor space)", "Petak aksesori (ruang luar)")
    .replace(", from ", ", dari ")
    .replace(/ to /g, " hingga ");
}

/** "Terrace Home Type C1 (corner)" -> "Rumah Teres Jenis C1 (lot sudut)" */
function unitNameMs(s: string) {
  return s
    .replace(/^Terrace Home /, "Rumah Teres ")
    .replace(/ Type /, " Jenis ")
    .replace("(corner & end)", "(lot sudut & hujung)")
    .replace("(corner)", "(lot sudut)");
}

export function unitMs(u: UnitType): UnitType {
  const text = UNIT_TEXT_MS[u.id];
  return {
    ...u,
    name: unitNameMs(u.name),
    storeys: u.storeys === "Double storey" ? "Dua tingkat" : (KE_STOREYS_MS[u.storeys] ?? u.storeys),
    variants: u.variants.map((v) => ({ ...v, position: positionMs(v.position) })),
    keySpaces: u.keySpaces.map((k) => KEY_SPACES_MS[k] ?? k),
    floorPlanNote: text?.floorPlanNote ?? u.floorPlanNote,
    priceLabel: u.priceLabel === "Price on request" ? "Harga atas permintaan" : u.priceLabel.replace(/ to /g, " hingga "),
    availabilityNote: text?.availabilityNote ?? AVAILABILITY_MS[u.availabilityNote] ?? u.availabilityNote,
    image: u.image ? captionMs(u.image) : null,
  };
}

/* FAQ */

const SRC_MS: Record<string, string> = {
  "Developer digital brochure": "Brosur digital pemaju",
  "Developer brochure": "Brosur pemaju",
  "Airria Plus brochure": "Brosur Airria Plus",
  "Phase 3 price list, 07/09/2026": "Senarai harga Fasa 3, 07/09/2026",
  "Brochure and price list": "Brosur dan senarai harga",
  "kindle-estate.com.my, permit details": "kindle-estate.com.my, butiran permit",
  "EcoWorld promotion, Dec 2026": "Promosi EcoWorld, Dis 2026",
};

const WT = "wellington-garden-terrace";
const WG = "wellington-garden-homes";
const AP = "airria-plus";
const KE = "kindle-estate";

const QA_MS: Record<string, [string, string][]> = {
  [WT]: [
    ["Apakah jenis pegangan tanahnya?", "Pajakan, 99 tahun, tamat pada 16/06/2121."],
    ["Bilakah jangkaan siapnya?", "Brosur menyatakan jangkaan siap pada November 2026. Sila sahkan status pembinaan dan serahan kunci terkini dengan perunding."],
    ["Siapakah pemajunya?", "Paragon Pinnacle Sdn. Bhd. (1098122-T), sebuah syarikat EcoWorld. Lesen pemaju 14505/09-2028/1134(R)."],
    [
      "Berapa banyak unit dan apakah saiz yang ditawarkan?",
      "Sebanyak 305 unit merangkumi fasa P2F-2 (160 unit) dan P2F-4 (145 unit), Jenis T1 hingga T5, dengan keluasan binaan dari 1,469 hingga 1,694 sq ft. Status unit semasa perlu disahkan dengan perunding.",
    ],
    [
      "Apakah pakej promosi semasa?",
      "Untuk Disember 2026, harga bermula dari sekitar RM580k dengan rebat sehingga RM50k. Lot tengah: Bumiputera 15% + RM20,000, bukan Bumiputera 10% + RM20,000. Lot sudut dan lot hujung: Bumiputera 12%, bukan Bumiputera 9%, dengan bantuan ansuran (RM24,000 hingga RM45,000) dan yuran penyelenggaraan RM4,200. Baris terpilih: Bumiputera 15% + RM50,000, bukan Bumiputera 10% + RM50,000. Tanya perunding pakej yang sesuai untuk unit pilihan anda.",
    ],
    [
      "Di manakah galeri jualannya?",
      "EcoWorld Gallery @ Eco Grandeur, Lot 6232, Persiaran Mokhtar Dahari, 42300 Bandar Puncak Alam, Selangor. Dibuka Isnin hingga Jumaat 9 pagi hingga 6 petang, hujung minggu dan cuti umum 10 pagi hingga 6 petang. Waze: Eco Grandeur Sales Gallery.",
    ],
  ],
  [WG]: [
    ["Apakah jenis pegangan tanahnya?", "Brosur menyatakan 99 tahun, tamat pada 16/06/2121."],
    ["Bilakah jangkaan siapnya?", "Brosur menyatakan jangkaan siap pada November 2026. Sila sahkan status pembinaan dan serahan kunci terkini dengan perunding."],
    ["Berapa bilik tidur Garden Home ini?", "Keempat-empat jenis (G1 hingga G4) mempunyai empat bilik tidur dan tiga bilik air, dengan keluasan binaan dari 1,651 hingga 1,700 sq ft."],
    ["Berapa jumlah unitnya?", "Sebanyak 300 unit: P2F-1 (174 unit) dan P2F-3 (126 unit). Status unit semasa perlu disahkan dengan perunding."],
    [
      "Apakah pakej promosi semasa?",
      "Untuk Disember 2026, harga bermula dari sekitar RM680k dengan rebat sehingga RM90k. Pakej: Bumiputera 15% + RM45,000 + MOT percuma atau RM20,000; bukan Bumiputera 10% + RM45,000 + MOT percuma atau RM20,000. Baris terpilih dibuka secara siapa cepat dia dapat untuk pembeli yang sedia menandatangani SPA (pinjaman lulus atau tunai).",
    ],
    [
      "Apakah kemudahan yang dipaparkan dalam brosur?",
      "Brosur menampilkan Grand Entrance, Wellington Place, Stargazer's Gazebo dan Pocket Garden. Tanya perunding untuk senarai kemudahan penuh.",
    ],
  ],
  [AP]: [
    [
      "Di manakah Airria Plus dan siapakah pemajunya?",
      "Airria Plus ialah projek kediaman seluas 59 ekar di Kundang, Selangor, oleh Adenland (Kundang) Sdn Bhd (970958-D). Ia boleh dihubungi melalui Lebuhraya LATAR, Guthrie Corridor Expressway dan Lebuhraya Utara-Selatan.",
    ],
    [
      "Berapakah harga rumah Fasa 3?",
      "Harga jualan bersih dalam senarai harga Fasa 3 bermula dari RM672,100 (Jenis A lot tengah) hingga RM1,074,200 (Jenis D lot sudut), melibatkan 156 lot di Blok 24, 25, 31 hingga 35 dan 37 hingga 43. Harga dan status unit boleh berubah, jadi sahkan unit dengan perunding.",
    ],
    [
      "Bagaimanakah diskaun Bumiputera dikira?",
      "Sebanyak 71 daripada 156 lot Fasa 3 ialah lot Bumiputera. Lot ini disenaraikan dengan harga kasar SPA dan diskaun Bumiputera 7%; harga bersih itulah yang dipaparkan di halaman ini. Contohnya, lot Bumiputera Jenis A lot tengah berharga RM722,688 kasar, tolak RM50,588, menjadikannya RM672,100 bersih. Lot lain tidak menerima diskaun.",
    ],
    [
      "Apakah jenis rumah yang ditawarkan?",
      "Semuanya rumah teres dua tingkat dengan empat bilik tidur dan tiga bilik air. Jenis A berukuran 20' x 65' (2,046 hingga 2,094 sq ft), Jenis B 20' x 68' (2,165 hingga 2,213 sq ft), Jenis C lot sudut 22' x 65' (2,308 sq ft) dan Jenis D lot sudut atau lot hujung 22' x 68' (2,443 sq ft). Setiap susun atur mempunyai bilik tidur di tingkat bawah dan ruang belajar di tingkat atas.",
    ],
    [
      "Apakah kemudahan yang dirancang?",
      "Clubhouse dengan gelanggang badminton, gimnasium, kafe, tadika, surau dan pejabat pengurusan, bersebelahan taman tasik pusat seluas 7 ekar yang menempatkan kolam renang 25m, kolam kanak-kanak, tapak BBQ, dua taman permainan kanak-kanak, dua gim luar, dek tinjau, amfiteater, rumah pokok, denai hutan, trek jogging dan berbasikal 1km, taman rempah komuniti, sunken lounge, gelanggang sukan pelbagai guna, taman dan pondok pengawal.",
    ],
    [
      "Apakah jenis pegangan tanah dan bilakah jangkaan siapnya?",
      "Kedua-duanya tidak dinyatakan dalam brosur atau senarai harga. Tanya Aqil tentang pegangan tanah, lesen pemaju, permit iklan dan jangkaan tarikh siap sebelum anda membuat booking.",
    ],
  ],

  [KE]: [
    [
      "Siapakah pemajunya?",
      "Maha Harapan Sdn Bhd (201401023489 / 1099576-T), anak syarikat milik penuh Y&G Corporation Bhd. Lesen pemaju 30752/04-2029/0094(A), permit iklan dan jualan 30752-1/02-2029/0157(N)-(S).",
    ],
    [
      "Apakah maksud unit bawah dan unit atas?",
      "Setiap blok townhouse dua tingkat menempatkan dua rumah berasingan, masing-masing dengan pintu masuk persendirian. Unit bawah berada di tingkat bawah dengan teres atau taman persendirian dan akses terus ke taman linear. Unit atas berada di tingkat atas dengan tangga sendiri dan dek bumbung pelbagai guna. Jenis E pula ialah rumah dua tingkat penuh.",
    ],
    [
      "Berapakah harga rumahnya?",
      "Butiran permit menyenaraikan harga jualan RM435,680 hingga RM458,080 untuk Jenis C, RM525,280 hingga RM547,680 untuk Jenis B1, RM547,680 hingga RM631,680 untuk Jenis A1 hingga A6, RM558,000 hingga RM581,280 untuk Jenis B3, B4 dan B6, RM547,680 hingga RM570,080 untuk Jenis B2 dan D, serta RM603,680 hingga RM626,080 untuk Jenis E. Tanya Aqil untuk harga unit semasa dan pakej.",
    ],
    [
      "Apakah saiznya dan berapa jumlah unit?",
      "Sebanyak 396 unit. Keluasan binaan ialah 1,101 sq ft (Jenis A1 hingga A6, 174 unit), 1,134 sq ft (Jenis B1, 138 unit), 1,220 sq ft (Jenis B2, 20 unit), 1,225 sq ft (Jenis B3, B4 dan B6, 16 unit), 886 sq ft (Jenis C, 12 unit), 1,223 sq ft (Jenis D, 18 unit) dan 1,260 sq ft (Jenis E, 18 unit), di atas lot 24' x 90', 24' x 76' dan 32' x 76'.",
    ],
    [
      "Apakah jenis pegangan tanah dan bilakah jangkaan siapnya?",
      "Pajakan, 99 tahun, tamat pada 24 November 2093. Jangkaan siap dalam 48 bulan, iaitu Mac 2030. Tanah ini dicagarkan kepada Alliance Bank Malaysia Berhad dan pihak berkuasa yang meluluskan ialah Majlis Perbandaran Selayang.",
    ],
    [
      "Adakah ia berpagar dan berpengawal, dan apa ciri hijaunya?",
      "Ya, berpagar dan berpengawal sepenuhnya dengan pemantauan 24/7. Rumah hanya menghadap utara atau selatan, menggunakan courtyard untuk cahaya dan pengudaraan, penebat bumbung rockwool, cat rendah VOC dan konkrit hijau, dan projek ini mendapat pensijilan GreenRE Bronze sementara.",
    ],
  ],
};

export function faqsMs(list: FAQ[]): FAQ[] {
  return list.map((f) => {
    const qa = QA_MS[f.projectSlug]?.[f.sortOrder - 1];
    return { ...f, question: qa?.[0] ?? f.question, answer: qa?.[1] ?? f.answer, source: SRC_MS[f.source] ?? f.source };
  });
}

export const NEARBY_NAMES_MS: Record<string, string> = {
  "North South Expressway": "Lebuhraya Utara-Selatan",
  "Sungai Buloh Hospital": "Hospital Sungai Buloh",
  "LATAR Highway": "Lebuhraya LATAR",
  "DASH Highway": "Lebuhraya DASH",
  "LATAR Expressway": "Lebuhraya LATAR",
  "Jaya Grocer (upcoming, Emerald Central)": "Jaya Grocer (akan datang, Emerald Central)",
  "Selgate Hospital (future)": "Hospital Selgate (akan datang)",
};

/* Site wide wording */

export const SITE_MS = {
  consultantTitle: "Perunding Hartanah",
  serviceApproach:
    "Bimbingan peribadi dari pertanyaan pertama hingga kunci di tangan, supaya anda membuat keputusan hartanah yang tepat, melalui proses pembelian dengan yakin dan akhirnya menerima kunci rumah sendiri.",
  consentText:
    "Saya bersetuju untuk dihubungi oleh Aqil Hazim berkenaan pertanyaan ini dan membenarkan butiran yang saya berikan diproses bagi tujuan tersebut.",
  calculatorDisclaimer:
    "Semua pengiraan adalah anggaran untuk tujuan perancangan sahaja. Ia bukan sebut harga bank, kelulusan pembiayaan atau nasihat undang-undang.",
  upfront: {
    "Down payment": "Bayaran pendahuluan",
    "SPA legal fees": "Yuran guaman SPA",
    "Loan agreement legal fees": "Yuran guaman perjanjian pinjaman",
    "Stamp duty (MOT & loan)": "Duti setem (MOT & pinjaman)",
  } as Record<string, string>,
};

/** Supports {project}, {location}, {unit}, {config}, {price}, {shortlist}, {consultant} */
export const WHATSAPP_MS: Record<WhatsAppContext, string> = {
  general: "Hi {consultant}, saya sedang mencari rumah dan ingin dapatkan panduan peribadi.",
  project_overview: "Hi {consultant}, saya berminat dengan {project} ({location}). Boleh kongsikan maklumat lanjut tentang projek ini?",
  unit_type: "Hi {consultant}, saya ingin tahu lebih lanjut tentang {unit} di {project} ({config}). {price}",
  price: "Hi {consultant}, boleh kongsikan senarai harga terkini dan pakej semasa untuk {project}? Saya faham promosi tertakluk kepada terma pemaju.",
  availability: "Hi {consultant}, adakah {unit} di {project} masih ada? Saya faham status unit perlu disahkan oleh {consultant}.",
  virtual_tour: "Hi {consultant}, saya sudah melihat susun atur {unit} di {project}. Boleh kita atur lawatan atau sesi walkthrough?",
  financial_planner: "Hi {consultant}, saya sudah mencuba perancang kewangan di laman anda dan ingin berbincang tentang anggaran untuk {project}.",
  comparison: "Hi {consultant}, saya sedang membandingkan pilihan ini: {shortlist}. Boleh bantu saya pilih yang paling sesuai?",
  viewing: "Hi {consultant}, saya ingin mengatur lawatan untuk {project}{unit}.",
};
