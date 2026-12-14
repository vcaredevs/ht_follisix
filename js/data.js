(function(){
// ─────────────────────────────────────────────────────────────
// CENTRAL CONTENT — single source for every product, routine and
// trust statement on the page.
// Source of truth: "Follisix Kit — Clinical Guide for Doctors"
// (Follisix_Kit_for_Doctors_corrected_3.pptx), packaging photography,
// and the product benefit list supplied by VCare.
// ─────────────────────────────────────────────────────────────

const CLINIC = "Praba's VCare Health Clinic Pvt. Ltd.";

const KIT_IMAGE = "assets/follisix-kit.webp"; // original composite photograph (1164×774, transparent)
const KIT_W = 1164;
const KIT_H = 774;
const FOCUS = { kit: { x: 0.5, y: 0.5, s: 1 } };

const PRODUCTS = [
  {
    id: "shampoo",
    no: "01",
    stage: "Cleanse",
    name: "Follisix Shampoo",
    short: "Shampoo",
    volume: "200 ml",
    imperial: "6.76 fl. oz.",
    format: "Pump bottle",
    onPack: "Hair cleansing & strengthening",
    line: "Cleansing base with ceramides, rice protein and rosemary.",
    when: "Mornings of Day 2 and Day 5, with Day Care Lotion",
    image: "assets/shampoo.webp",
    hero: "assets/t-shampoo.webp",
    rows: [
      ["Sodium Hyaluronate, Hydrolyzed Glycosaminoglycans, Betaine, Panthenol", "Hydration and moisture retention"],
      ["Ceramides (EOP, NS, NP, AS, AP)", "Barrier repair"],
      ["Hydrolyzed Rice Protein", "Keratin reinforcement and hair strengthening"],
      ["Calendula Officinalis, Chamomile Oil, Laminaria Digitata, Phyllanthus Emblica", "Anti-inflammatory and antioxidant; rich in minerals and vitamins"],
      ["Rosmarinus Officinalis (Rosemary) Extract", "Circulation and scalp vitality"],
    ],
  },
  {
    id: "anagenix",
    no: "02",
    stage: "Stimulate",
    name: "Anagenix Hair Lotion",
    short: "Anagenix",
    volume: "75 ml",
    imperial: "2.54 fl. oz.",
    format: "Tube with scalp applicator",
    onPack: "Follicle activating complex",
    line: "Follicle-stimulation lotion with Redensyl and Kapilarine complex.",
    highlight: "Supports Hair Regrowth",
    when: "Nights of Day 1, Day 4 and Day 7",
    image: "assets/anagenix.webp",
    hero: "assets/t-anagenix.webp",
    rows: [
      ["Capsicum Frutescens", "Follicle stimulation and micro-circulation"],
      ["N-acetyl-L-tyrosine, Glycine, Lysine, Histidine, Arginine, Aspartic Acid", "Keratin reinforcement"],
      ["Larix Europaea + Camellia Sinensis Extract (Redensyl)", "Anti-hair-fall, anti-irritation, calming and hair growth"],
      ["Panthenol", "Scalp soothing and nutrient support"],
      ["Kigelia Africana, Salvia Sclarea, Cinnamomum Zeylanicum, Ginkgo Biloba (Kapilarine complex)", "Anti-hair-fall, DHT blockage, anti-inflammatory and micro-circulation"],
    ],
  },
  {
    id: "day",
    no: "03",
    stage: "Daytime",
    name: "Day Care Lotion",
    short: "Day Care",
    volume: "50 ml",
    imperial: "1.69 fl. oz.",
    format: "Dropper bottle",
    onPack: "Follicle stimulating & nourishing",
    line: "Daytime lotion with copper peptide, Redensyl and ginseng exosomes.",
    when: "Every morning, Day 1 to Day 7",
    image: "assets/day.webp",
    hero: "assets/t-day.webp",
    rows: [
      ["Copper Tripeptide-1", "Micro-circulation, follicle repair, thicker hair"],
      ["Sodium Hyaluronate Crosspolymer, Hydrolyzed Hyaluronic Acid, Hyaluronic Acid, Hydrolyzed Glycosaminoglycans, Betaine, Trehalose", "Deep hydration and moisture matrix"],
      ["Black Rice Ferment Filtrate", "Hair conditioning and repair; natural moisturizing factor"],
      ["Glycine, Panthenol", "Hair conditioning and nourishing"],
      ["Biotinoyl Tripeptide-1", "Strengthens the hair root, follicular anchorage, keratin production, micro-circulation"],
      ["Larix Europaea + Camellia Sinensis Extract (Redensyl)", "Anti-irritation, anti-hair-fall, calming and hair regrowth"],
      ["Panax Ginseng Extract (ginseng exosomes)", "Telogen reversal and follicle stimulation"],
    ],
  },
  {
    id: "night",
    no: "04",
    stage: "Overnight",
    name: "Night Care Lotion",
    short: "Night Care",
    volume: "75 ml",
    imperial: "2.54 fl. oz.",
    format: "Tube with scalp applicator",
    onPack: "Follicle nourishing & revitalizing",
    line: "Overnight lotion with Bioplacenta peptides and Capixyl.",
    when: "Nights of Day 2, 3, 5 and 6",
    image: "assets/night.webp",
    hero: "assets/t-night.webp",
    rows: [
      ["Biotinoyl Tripeptide-1, sh-Oligopeptide-1 & -2, sh-Polypeptide-1, -9 & -11, Bacillus / Folic Acid Ferment Filtrate Extract (Bioplacenta)", "Angiogenesis, follicle stimulation, follicular cell renewal and dermal papilla development"],
      ["Acetyl Tetrapeptide-3 + Trifolium Pratense (Red Clover) Extract (Capixyl)", "DHT blocker, anti-inflammatory, hair anchorage"],
      ["Sodium Hyaluronate", "Moisture and barrier support"],
      ["Pyridoxine HCl (Vitamin B6), Calcium Pantothenate (Vitamin B5 precursor)", "Essential vitamins and nutrient support"],
      ["Biotinoyl Tripeptide-1, Apigenin, Oleanolic Acid (SpecKare BT1HG)", "Micro-circulation, DHT blockage, cell renewal"],
    ],
  },
];
const byId = Object.fromEntries(PRODUCTS.map((p) => [p.id, p]));

// Routine — exactly as the doctors' guide. After Day 7 the cycle restarts from Day 2.
const ROUTINE = [
  { day: 1, am: ["day"], pm: ["anagenix"] },
  { day: 2, am: ["shampoo", "day"], pm: ["night"] },
  { day: 3, am: ["day"], pm: ["night"] },
  { day: 4, am: ["day"], pm: ["anagenix"] },
  { day: 5, am: ["shampoo", "day"], pm: ["night"] },
  { day: 6, am: ["day"], pm: ["night"] },
  { day: 7, am: ["day"], pm: ["anagenix"] },
];

// Signature actives — composition, product and function exactly as listed in the guide.
const ACTIVES = [
  { id: "redensyl", name: "Redensyl", kind: "Botanical complex", comp: "Larix Europaea + Camellia Sinensis Extract", in: ["anagenix", "day"], fn: "Anti-hair-fall, anti-irritation, calming and hair growth / regrowth" },
  { id: "kapilarine", name: "Kapilarine", kind: "Botanical complex", comp: "Kigelia Africana, Salvia Sclarea, Cinnamomum Zeylanicum, Ginkgo Biloba", in: ["anagenix"], fn: "Anti-hair-fall, DHT blockage, anti-inflammatory and micro-circulation" },
  { id: "copper", name: "Copper peptide", kind: "Peptide", comp: "Copper Tripeptide-1", in: ["day"], fn: "Micro-circulation, follicle repair, thicker hair" },
  { id: "ginseng", name: "Ginseng exosomes", kind: "Plant extract", comp: "Panax Ginseng Extract", in: ["day"], fn: "Telogen reversal and follicle stimulation" },
  { id: "bioplacenta", name: "Bioplacenta", kind: "Peptide complex", comp: "Biotinoyl Tripeptide-1, sh-Oligopeptide-1 & -2, sh-Polypeptide-1, -9 & -11, Bacillus / Folic Acid Ferment Filtrate Extract", in: ["night"], fn: "Angiogenesis, follicle stimulation, follicular cell renewal and dermal papilla development" },
  { id: "capixyl", name: "Capixyl", kind: "Peptide + botanical", comp: "Acetyl Tetrapeptide-3 + Trifolium Pratense (Red Clover) Extract", in: ["night"], fn: "DHT blocker, anti-inflammatory, hair anchorage" },
  { id: "speckare", name: "SpecKare BT1HG", kind: "Peptide + botanical", comp: "Biotinoyl Tripeptide-1, Apigenin, Oleanolic Acid", in: ["night"], fn: "Micro-circulation, DHT blockage, cell renewal" },
];

// Key published evidence — links exactly as in the guide.
const REFERENCES = [
  { src: "PubMed Central", id: "PMC13113319", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC13113319/" },
  { src: "PubMed Central", id: "PMC7840088", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC7840088/" },
  { src: "PubMed", id: "PMID 17703734", url: "https://pubmed.ncbi.nlm.nih.gov/17703734/" },
  { src: "PubMed Central", id: "PMC13159305", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC13159305/" },
  { src: "PubMed Central", id: "PMC12678491", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC12678491/" },
  { src: "NCBI Bookshelf", id: "NBK541024", url: "https://www.ncbi.nlm.nih.gov/books/NBK541024/" },
  { src: "PubMed Central", id: "PMC5608132", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC5608132/" },
];

const INDICATIONS = ["Androgenetic alopecia (pattern hair loss)", "Diffuse hair loss"];
const CONTRAINDICATIONS = ["Hypersensitivity to any ingredient", "Broken or inflamed scalp", "Pregnancy or breastfeeding"];

// Gender-specific content for "Who should consider Follisix?" (wording supplied by VCare).
const CONCERNS = {
  male: {
    label: "Male",
    items: [
      { name: "Androgenetic alopecia", text: "Pattern hair loss. In men, it commonly shows as recession at the temples and thinning at the crown.", areas: ["Temples", "Crown", "Hairline"] },
      { name: "Diffuse hair loss", text: "Thinning spread across the scalp rather than confined to one area.", areas: ["Whole scalp", "Overall density"] },
    ],
    suitable: ["Androgenetic alopecia (male pattern hair loss)", "Diffuse hair loss"],
    avoid: ["Hypersensitivity to any ingredient", "Broken or inflamed scalp"],
  },
  female: {
    label: "Female",
    items: [
      { name: "Female pattern hair loss", clinical: "Androgenetic alopecia", text: "Female pattern hair loss commonly appears as progressive thinning around the central parting and crown.", areas: ["Central parting", "Crown", "Reduced density"] },
      { name: "Diffuse hair loss", text: "Thinning spread across the scalp, resulting in reduced overall hair density.", areas: ["Whole scalp", "Overall density"] },
    ],
    suitable: ["Androgenetic alopecia (female pattern hair loss)", "Diffuse hair loss"],
    avoid: ["Hypersensitivity to any ingredient", "Broken or inflamed scalp", "Pregnancy or breastfeeding"],
  },
};

const PILLARS = [
  { id: "expertise", icon: "award", title: "Backed by 23 years of expertise", text: "Developed with years of expertise in hair and scalp care." },
  { id: "rnd", icon: "flask", title: "In-house R&D", text: "Formulated by our dedicated research and development team." },
  { id: "certified", icon: "badge", title: "Certified manufacturing", text: "Manufactured in our ISO 9001 and GMP-certified facilities." },
  { id: "science", icon: "actives", title: "Science-backed formulations", text: "Developed through advanced research in cosmetics and nutraceuticals." },
  { id: "quality", icon: "shield", title: "Focus on quality & safety", text: "Formulated with a focus on quality, safety and evolving hair care needs." },
];

// Explainer video (motion graphics generated from the guide). Chapters in seconds.
const VIDEO = {
  src: "assets/follisix-explainer.mp4",
  poster: "assets/follisix-explainer-poster.jpg",
  captions: "assets/follisix-explainer.vtt",
  chapters: [
    { t: 0, title: "Introduction", note: "What the Follisix Kit is for" },
    { t: 10, title: "What's in the box", note: "Four formulas, one system" },
    { t: 23, title: "Each product, explained", note: "Ingredients and key benefits" },
    { t: 91, title: "How to use", note: "The seven-day routine" },
    { t: 111, title: "Hair growth support", note: "Consistent care over time" },
    { t: 124, title: "Is it right for you?", note: "Suitability and next step" },
  ],
};

const FAQS = [
  { q: "What makes Follisix different from other hair fall control products?", a: "While most hair care routines rely on a shampoo or serum, Follisix combines four targeted formulations in a structured 7-day routine to address different aspects of hair and scalp health." },
  { q: "Can Follisix support hair regrowth along with hair fall control?", a: "Yes. Follisix includes Anagenix Hair Lotion, designed to support hair growth, along with complementary formulations that focus on maintaining scalp and follicle health." },
  { q: "Why does Follisix follow a 7-day hair care routine?", a: "The structured 7-day routine simplifies the application of multiple hair care products. It helps you maintain consistency without having to figure out what to apply and when." },
  { q: "Is Follisix only for people experiencing excessive hair fall?", a: "Follisix focuses on overall hair and scalp health, making it a potential home care option for individuals concerned about weak hair, thinning, hair fall and maintaining healthy hair growth." },
  { q: "Can Follisix replace clinical hair fall treatments?", a: "Follisix offers a comprehensive home care routine for hair fall management and hair growth support. However, clinical treatments may be necessary depending on the cause and severity of hair loss." },
  { q: "How long will one Follisix Home Care Kit last?", a: "Each Follisix Home Care Kit is designed to support a repeating 7-day hair care routine. The duration of the kit depends on the recommended quantity and frequency of application of each product." },
  { q: "Is Follisix suitable for age-related hair thinning?", a: "Follisix is designed to support follicle nourishment, scalp health and healthy hair growth. Its targeted formulations can complement the management of age-related hair thinning, depending on the underlying cause." },
  { q: "Can I continue using my regular hair styling products?", a: "Yes, provided they are compatible with the Follisix formulations. Avoid excessive heat styling and product buildup, and follow the recommended application instructions for Follisix Day Care and Night Care lotions." },
  { q: "Do I get expert guidance on how to use the Follisix Kit?", a: "Follisix comes with a structured 7-day routine that guides you on what to apply, when to apply and how to follow your morning and night hair care steps. You can also consult a VCare hair expert for personalised guidance." },
  { q: "Can I use Follisix alongside hair growth supplements?", a: "Yes. Follisix focuses on external scalp care, follicle nourishment and hair growth support, while supplements can help address internal nutritional needs. Consult a hair expert to identify suitable supplements based on your individual requirements." },
];

const FLAGS = [
  "Benefit wording (DHT blocker, hair growth / regrowth, telogen reversal, angiogenesis) comes from the doctors' guide. Confirm it is approved for a consumer-facing page.",
  "Application technique (amount per use, how to apply, leave-on or rinse) is not in the guide. Add it to the routine section and video if VCare wants it shown.",
  "The explainer video uses a synthetic (AI) voice matched to the supplied reference recording, and an original music bed. A recorded doctor voice can replace it later.",
  "Why VCare claims (23 years of expertise, in-house R&D, ISO 9001 and GMP-certified manufacturing) were supplied by VCare; keep certificates on file before launch.",
  "Clinic locations (cities and addresses), Privacy Policy and Terms URLs are still needed.",
  "Who It's For scalp photographs were supplied by VCare; confirm written consent from the people shown before launch.",
  "Consultation form is in prototype mode: it validates but sends nothing.",
  "The official VCare SVG logo is in place; a standalone Follisix wordmark file would replace the text wordmark.",
];

// Hero arrangement — centre (cx, % of stage width), height (h, % of stage height), entry side.
const HERO_PRODUCTS = [
  { id: "shampoo", cx: 31, h: 47, from: -1, depth: 16, delay: 1150 },
  { id: "day", cx: 42.6, h: 31, from: -1, depth: 22, delay: 1300 },
  { id: "night", cx: 56.2, h: 43, from: 1, depth: 16, delay: 1250 },
  { id: "anagenix", cx: 69.6, h: 43, from: 1, depth: 12, delay: 1100 },
];
const HERO_SPOTLIGHT = ["shampoo", "anagenix", "day", "night"];

// Banner 1 ingredient reveal (sequence as supplied by VCare)
const HERO_INGREDIENTS = ["Biotinoyl Tripeptide-1", "sh-Oligopeptide-1 & -2", "Capixyl", "Redensyl", "Apigenin", "Ginseng exosomes", "Black Rice Ferment Filtrate", "Kapilarine complex", "Ceramides"];

// Banner 2 benefits
const KIT_BENEFITS = [
  { icon: "follicle", label: "Activates Hair Follicles" },
  { icon: "flow", label: "Boosts Blood Circulation" },
  { icon: "renew", label: "Supports Cell Renewal" },
  { icon: "roots", label: "Strengthens Hair Roots" },
  { icon: "shield", label: "Helps Control DHT" },
  { icon: "phase", label: "Extends Hair Growth Phase" },
];

const CONTACT = {
  line: "Solve all your hair and skin concerns with our expert solutions.",
  email: "info@vcaretrichology.com",
  phone: "+91 709 2525 252",
  tel: "+917092525252",
};
const SOCIAL = [
  { id: "instagram", name: "Instagram", handle: "@vcare.clinics", cta: "Follow", url: "https://www.instagram.com/vcare.clinics/" },
  { id: "youtube", name: "YouTube", handle: "prabasvcare", cta: "Subscribe", url: "https://www.youtube.com/user/prabasvcare" },
  { id: "facebook", name: "Facebook", handle: "officialvcareclinics", cta: "Follow", url: "https://www.facebook.com/officialvcareclinics" },
  { id: "x", name: "X (Twitter)", handle: "@vcaregroups", cta: "Follow", url: "https://x.com/vcaregroups" },
];
const WHO_IMAGES = {
  male: [{ src: "assets/who-m1.webp", alt: "Man with mild thinning at the frontal hairline, three-quarter view", pos: "50% 30%" }, { src: "assets/who-m2.webp", alt: "Top view of a man's scalp with mild diffuse thinning", pos: "50% 34%" }],
  female: [{ src: "assets/who-f1.webp", alt: "Top view of a woman's scalp with a slightly widened central parting", pos: "50% 32%" }, { src: "assets/who-f2.webp", alt: "Top view of a woman's scalp with mild diffuse thinning", pos: "50% 30%" }],
};

// ─────────────────────────────────────────────────────────────
// SITE CONFIGURATION — the only place to switch staging → production.
// Fill these from verified VCare sources; nothing here is invented.
// ─────────────────────────────────────────────────────────────
const SITE = {
  mode: (typeof window !== "undefined" && window.__FOLLISIX_MODE__) || "staging", // set by the build: "staging" (review) or "production"
  booking: {
    endpoint: null,                      // e.g. "https://api.vcare.example/consultations" — null keeps the form in prototype mode
    method: "POST",
    headers: { "Content-Type": "application/json" },
    timeoutMs: 15000,
  },
  legal: { privacyUrl: null, termsUrl: null },
  clinics: [],                           // [{ id, city, name, address, mapUrl }] — verified locations only
  analytics: { requireConsent: true },   // events are sent only after the host's consent tool sets window.vcareAnalyticsConsent = true
  seo: {
    title: "Follisix by VCare — Four-formula topical hair care routine",
    description: "The VCare Follisix Kit: four formulas for androgenetic alopecia and diffuse hair loss, used morning and night on a seven-day cycle. Book a consultation with a VCare doctor.",
    image: "assets/follisix-explainer-poster.jpg",
  },
};

window.__VTT="WEBVTT\n\n1\n00:00:00.800 --> 00:00:03.204\nMeet the Follisix Kit by VCare.\n\n2\n00:00:03.314 --> 00:00:09.568\nA four-product topical routine, designed for androgenetic alopecia and diffuse hair loss.\n\n3\n00:00:11.400 --> 00:00:18.152\nInside the box: Follisix Shampoo, Anagenix Hair Lotion, Day Care Lotion and Night Care Lotion.\n\n4\n00:00:18.262 --> 00:00:22.481\nFour formulas, used morning and night, on a seven-day cycle.\n\n5\n00:00:24.330 --> 00:00:27.041\nFollisix Shampoo is the cleansing step.\n\n6\n00:00:27.151 --> 00:00:36.322\nCeramides help repair the scalp barrier, rice protein reinforces keratin, and rosemary supports circulation and scalp vitality.\n\n7\n00:00:36.431 --> 00:00:39.625\nUse it on the mornings of Day 2 and Day 5.\n\n8\n00:00:41.440 --> 00:00:44.657\nAnagenix Hair Lotion is the stimulation step.\n\n9\n00:00:44.767 --> 00:00:52.612\nIt combines Redensyl and the Kapilarine complex with capsicum, for follicle stimulation and micro-circulation.\n\n10\n00:00:52.722 --> 00:00:58.252\nIt has a built-in scalp applicator, and is used on the nights of Day 1, 4 and 7.\n\n11\n00:01:00.210 --> 00:01:03.066\nDay Care Lotion is used every morning.\n\n12\n00:01:03.176 --> 00:01:13.481\nCopper peptide supports micro-circulation and follicle repair, Redensyl targets hair fall, and ginseng exosomes support follicle stimulation.\n\n13\n00:01:15.150 --> 00:01:17.416\nNight Care Lotion works overnight.\n\n14\n00:01:17.526 --> 00:01:27.094\nBioplacenta peptides support follicle stimulation and cell renewal, while Capixyl and SpecKare target DHT and hair anchorage.\n\n15\n00:01:27.204 --> 00:01:30.763\nUse it on the nights of Day 2, 3, 5 and 6.\n\n16\n00:01:32.400 --> 00:01:34.633\nHere is how to use the kit.\n\n17\n00:01:34.743 --> 00:01:39.783\nDay Care Lotion every morning, with the shampoo added on Days 2 and 5.\n\n18\n00:01:39.893 --> 00:01:44.189\nAt night, alternate Anagenix and Night Care Lotion, as shown.\n\n19\n00:01:44.299 --> 00:01:48.837\nAfter Day 7, restart from Day 2, and continue the cycle.\n\n20\n00:01:52.400 --> 00:01:55.892\nFollow the routine consistently, morning and night.\n\n21\n00:01:56.002 --> 00:02:01.024\nFollisix is designed to support healthy, fuller-looking hair growth over time.\n\n22\n00:02:01.134 --> 00:02:03.331\nIndividual results vary.\n\n23\n00:02:05.400 --> 00:02:09.561\nFollisix is suitable for pattern hair loss and diffuse hair loss.\n\n24\n00:02:09.671 --> 00:02:18.730\nDo not use it if you are hypersensitive to any ingredient, if your scalp is broken or inflamed, or during pregnancy or breastfeeding.\n\n25\n00:02:20.580 --> 00:02:22.944\nStimulate. Strengthen. Regrowth.\n\n26\n00:02:23.054 --> 00:02:27.990\nSpeak to a VCare doctor to find out whether Follisix is right for you.\n";
window.FOLLISIX={PRODUCTS,byId,ROUTINE,CONCERNS,VIDEO,HERO_PRODUCTS,HERO_SPOTLIGHT,HERO_INGREDIENTS,SITE,WHO_IMAGES};
})();
