export type DeliveryAreaKey = "inside_dhaka" | "outside_dhaka";

export interface DeliveryAreaConfig {
  label: string;
  charge: number;
  advance: number;
}

export interface ProductItem {
  id: string;
  isHeroBundle?: boolean;
  qty?: number;
  customPrice?: number;
  name: string;
  subtitle: string;
  badge?: string;
  image: string;
}

export interface ProductFormItem {
  id: string;
  chipLabel: string;
  eyebrow: string;
  title: string;
  sub: string;
  image: string;
  alt: string;
  width: number;
  height: number;
  aura: string;
}

export interface HerbItem {
  name: string;
  sub: string;
  sheet: "s1" | "s2";
  quad: "q-tl" | "q-tr" | "q-bl" | "q-br";
}

export interface BenefitItem {
  title: string;
  description: string;
  sheet: "s1" | "s2";
  quad: "q-tl" | "q-tr" | "q-bl" | "q-br";
  numeric?: boolean;
}

export interface ProofRowItem {
  title: string;
  description: string;
  highlight?: string;
  numeric?: boolean;
}

export interface Bar360Config {
  frameCount: number;
  usePattern: boolean;
  framePattern: string;
  frames: string[];
  dragSensitivity: number;
  autoRotateSpeed: number;
}

export const SITE_CONFIG = {
  brandName: "DOOR BD Skincare and Cosmetics",
  heroProductName: "Seven Green Shampoo Bar (120g Original)",
  barcode: "6942929502958",
  unitPrice: 1499,
  comboDiscounts: {
    1: 0,
    2: 0,
    3: 0,
  } as Record<number, number>,
  deliveryAreas: {
    inside_dhaka: { label: "ঢাকার ভিতরে", charge: 80, advance: 100 },
    outside_dhaka: { label: "ঢাকার বাইরে", charge: 150, advance: 200 },
  } as Record<DeliveryAreaKey, DeliveryAreaConfig>,
  walletNumber: "01712516713",
  whatsappNumber: "8801886498465",
  facebookPageUrl: "https://www.facebook.com/doorbdskincare",
  messengerUrl: "https://m.me/doorbdskincare",
  sheetEndpoint:
    "https://script.google.com/macros/s/AKfycbyQMlbm4VsLm5nPgifx6NjVVUo7GrhCmWny9dEvQXGxKleOOxCF4Anwxx9FPFcl2XpMeg/exec",

  // =========================================================================
  // HERO 360° BAR TURNTABLE — DROP-IN REAL PRODUCT PHOTOS (ZERO CODE CHANGES)
  // =========================================================================
  // While `frames` is empty and `usePattern` is false, the hero renders a
  // procedural 3D shaded bevelled triangular green herbal bar textured with
  // `./images/bar-upright-cutout.webp`.
  //
  // TO SWAP IN REAL 360° PRODUCT PHOTOS LATER:
  // 1. Capture 24 evenly spaced photos (every 15° around the vertical axis),
  //    transparent WebP cutouts (~560x560px, <25KB each).
  // 2. Save them in:
  //      public/images/bar360/frame-01.webp ... public/images/bar360/frame-24.webp
  // 3. Either:
  //      (a) set `usePattern: true` below (auto-loads frame-01..frame-24), OR
  //      (b) list exact image URLs inside `frames: ['./images/bar360/frame-01.webp', ...]`.
  // =========================================================================
  bar360: {
    frameCount: 24,
    usePattern: false,
    framePattern: "./images/bar360/frame-{nn}.webp",
    frames: [],
    dragSensitivity: 0.46,
    autoRotateSpeed: 18,
  } as Bar360Config,

  // EXPANDABLE SHOP CATALOG: Add any new object here to render another product card
  products: [
    {
      id: "seven-green-1pc",
      isHeroBundle: true,
      qty: 1,
      name: "Seven Green Shampoo Bar — ১ পিস",
      subtitle: "অরিজিনাল 120g হার্বাল বার · ৪০–৬০ বার ওয়াশ · বারকোড ভেরিফাইড",
      badge: "বেস্টসেলার",
      image: "./images/form-box-bar.webp",
    },
    {
      id: "seven-green-2pc",
      isHeroBundle: true,
      qty: 2,
      name: "Seven Green Duo Pack — ২ পিস",
      subtitle: "২টি অরিজিনাল 120g হার্বাল বার · দীর্ঘমেয়াদী নিয়মিত স্ক্যাল্প কেয়ার",
      badge: "ডুয়ো প্যাক",
      image: "./images/shop-pack-2pc.webp",
    },
    {
      id: "seven-green-3pc",
      isHeroBundle: true,
      qty: 3,
      name: "Seven Green Family Pack — ৩ পিস",
      subtitle: "৩টি অরিজিনাল 120g হার্বাল বার · পুরো পরিবারের সম্পূর্ণ হার্বাল প্যাক",
      badge: "ফ্যামিলি প্যাক",
      image: "./images/shop-pack-3pc.webp",
    },
  ] as ProductItem[],
};

export const PRODUCT_FORMS: ProductFormItem[] = [
  {
    id: "box-bar",
    chipLabel: "Box-সহ bar",
    eyebrow: "রূপ ০১ / ০৪ · Box-সহ bar",
    title: "আসল 120g · Barcode Verified",
    sub: "বারকোড 6942929502958 ও অরিজিনাল গোল্ড-প্রিন্টেড বক্সসহ সরাসরি ইমপোর্টেড প্যাক।",
    image: "./images/form-box-bar.webp",
    alt: "Box-সহ অরিজিনাল Seven Green bar",
    width: 640,
    height: 404,
    aura: "radial-gradient(circle, rgba(190, 214, 188, 0.54) 0%, rgba(248, 245, 236, 0) 70%)",
  },
  {
    id: "bare-bar",
    chipLabel: "খালি সবুজ bar",
    eyebrow: "রূপ ০২ / ০৪ · খালি সবুজ bar",
    title: "১২টি ভেষজ উপাদানের সলিড বার",
    sub: "উসমান গ্রাস, ক্যাকুমেন বায়োটি, জিনসেং ও আদার প্রাকৃতিক নির্যাসে তৈরি খাঁটি বার।",
    image: "./images/bar-upright-cutout.webp",
    alt: "খালি সবুজ হার্বাল bar",
    width: 579,
    height: 560,
    aura: "radial-gradient(circle, rgba(173, 209, 175, 0.56) 0%, rgba(248, 245, 236, 0) 70%)",
  },
  {
    id: "lather-bar",
    chipLabel: "ফেনাসহ bar",
    eyebrow: "রূপ ০৩ / ০৪ · ফেনাসহ bar",
    title: "একটি বারেই ৪০–৬০ বার ওয়াশ",
    sub: "ভেজা চুলে ঘষলেই ওঠে মোলায়েম ভেষজ ফেনা—সালফেট বা কড়া কেমিক্যাল ছাড়াই।",
    image: "./images/form-lather-bar.webp",
    alt: "প্রাকৃতিক ভেষজ ফেনাসহ bar",
    width: 600,
    height: 558,
    aura: "radial-gradient(circle, rgba(214, 228, 218, 0.65) 0%, rgba(248, 245, 236, 0) 70%)",
  },
  {
    id: "mesh-bar",
    chipLabel: "Mesh bag-এ bar",
    eyebrow: "রূপ ০৪ / ০৪ · Mesh bag-এ bar",
    title: "শুকনো রাখলেই বার টিকবে বেশি দিন",
    sub: "ব্যবহারের পর মেশ ব্যাগে ঝুলিয়ে শুকনো রাখলে বার গলে যায় না, চলে মাসের পর মাস।",
    image: "./images/form-meshbag-bar.webp",
    alt: "Mesh bag-এ রাখা bar",
    width: 560,
    height: 635,
    aura: "radial-gradient(circle, rgba(226, 215, 192, 0.56) 0%, rgba(248, 245, 236, 0) 70%)",
  },
];

export const HERB_ITEMS: HerbItem[] = [
  {
    name: "Usman Grass",
    sub: "চুলের গোড়ায় পুষ্টি জোগাতে সাহায্য করে",
    sheet: "s1",
    quad: "q-tl",
  },
  {
    name: "Cacumen Biotae",
    sub: "খুশকি ও অতিরিক্ত তেল নিয়ন্ত্রণে সাহায্য করে",
    sheet: "s1",
    quad: "q-tr",
  },
  {
    name: "He Shou Wu",
    sub: "চুলের গোড়া মজবুত করতে সাহায্য করে",
    sheet: "s1",
    quad: "q-bl",
  },
  {
    name: "আদা ও Green Tea",
    sub: "স্ক্যাল্প পরিষ্কার ও সতেজ রাখতে সাহায্য করে",
    sheet: "s1",
    quad: "q-br",
  },
  {
    name: "মালবেরি পাতা",
    sub: "রুক্ষ চুলে প্রাকৃতিক উজ্জ্বলতা আনতে সাহায্য করে",
    sheet: "s2",
    quad: "q-tl",
  },
];

export const BENEFIT_ITEMS: BenefitItem[] = [
  {
    title: "কম খুশকি",
    description:
      "ক্যাকুমেন বায়োটি ও গ্রিন টি স্ক্যাল্পের অতিরিক্ত তেল ও খুশকি কমাতে সাহায্য করে, মাথার ত্বক রাখে হালকা ও পরিষ্কার।",
    sheet: "s2",
    quad: "q-tr",
  },
  {
    title: "কম চুল পড়া",
    description:
      "কড়া কেমিক্যাল শ্যাম্পুর বদলে ১২টি ভেষজ উপাদান চুলের গোড়া মজবুত করে চুল পড়া কমাতে সাহায্য করে।",
    sheet: "s1",
    quad: "q-bl",
  },
  {
    title: "বেশি দিন চলে",
    description:
      "পূর্ণ 120g সলিড হার্বাল বার—একটি বারেই ৪০–৬০ বার ওয়াশ হয়, তাই এক বারেই অনায়াসে মাস পার।",
    sheet: "s2",
    quad: "q-bl",
    numeric: true,
  },
];

export const PROOF_ROWS: ProofRowItem[] = [
  {
    title: "১. Barcode 6942929502958",
    description:
      "প্রতিটি অরিজিনাল বক্সের গায়ে ভেরিফাইড বারকোড থাকে—নকল বক্সে ভুল বা অস্পষ্ট কোড থাকে।",
    numeric: true,
  },
  {
    title: "২. পূর্ণ 120g ওজন (নকল 50–80g)",
    description:
      "বক্সসহ আসল বারের ওজন পূর্ণ 120g; বাজারের নকল বারগুলো ৫০–৮০ গ্রামের হালকা হয়।",
    numeric: true,
  },
  {
    title: "৩. Box-এর স্পষ্ট লেখা",
    description:
      "বক্সে সোনালি প্রিন্টে স্পষ্ট Cacumen Biotae / Isatis Indigotica / Seven Green লেখা থাকে।",
    highlight: "Cacumen Biotae / Isatis Indigotica / Seven Green",
  },
];

export const HOW_TO_USE_STEPS = [
  "ভেজা চুলে বারটি হালকাভাবে ঘষে প্রাকৃতিক ভেষজ ফেনা তুলুন।",
  "২–৩ মিনিট আলতোভাবে স্ক্যাল্প ম্যাসাজ করে পরিষ্কার পানি দিয়ে ধুয়ে ফেলুন (সপ্তাহে ২–৩ দিন)।",
  "ব্যবহারের পর শুকনো স্থানে বা মেশ ব্যাগে ঝুলিয়ে রাখুন। সংবেদনশীল ত্বকে আগে patch test করে নিন।",
];

export const FAQ_ITEMS = [
  {
    q: "একটি 120g বার কতদিন যাবে?",
    a: "সপ্তাহে ২–৩ দিন ব্যবহারে একটি আসল 120g বার প্রায় ৪০–৬০ বার ওয়াশ চলে (সাধারণত ২–৩ মাস)।",
  },
  {
    q: "সব ধরনের চুলে কি ব্যবহার করা যাবে?",
    a: "হ্যাঁ, নারী ও পুরুষ উভয়ের স্বাভাবিক, তৈলাক্ত বা খুশকিপ্রবণ স্ক্যাল্পে ব্যবহার উপযোগী। সংবেদনশীল ত্বকে আগে ছোট patch test করুন।",
  },
  {
    q: "ডেলিভারি পেতে কতদিন লাগে?",
    a: "সারা দেশে Cash on Delivery সুবিধা রয়েছে। ঢাকায় ১–২ কার্যদিবস এবং ঢাকার বাইরে ২–৪ কার্যদিবসের মধ্যে হোম ডেলিভারি পৌঁছে যায়।",
  },
];
