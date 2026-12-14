// Single source of truth for site identity. Used by metadata, sitemap, robots, schema and llms.txt.
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://sultanbaazar.com").replace(/\/$/, "");

export const API_URL = (process.env.NEXT_PUBLIC_BACKEND_API_URL ?? "https://api.sultanbaazar.com/api/v1").replace(/\/$/, "");

export const SITE = {
  name: "সুলতান বাজার",
  nameEn: "Sultan Bazar",
  legalName: "ASR Global Trade",
  tagline: "রান্নাঘরের বিশ্বস্ত সঙ্গী",
  phone: "+8801711229443",
  phoneDisplay: "+880 1711-229443",
  email: "asr.globaltrade.bd@gmail.com",
  address: {
    street: "House 26, Road 03, PC Culture Housing Society, Mohammadpur",
    city: "Dhaka",
    postalCode: "1216",
    country: "BD",
  },
  social: [
    "https://www.facebook.com/profile.php?id=61581883173632",
    "https://wa.me/8801711229443",
  ],
  logo: `${SITE_URL}/assets/logo-bg-removed.webp`,
  ogImage: `${SITE_URL}/assets/og-image.jpg`,
} as const;
