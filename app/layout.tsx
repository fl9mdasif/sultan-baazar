import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/shared/Navbar";
import BottomNav from "@/components/shared/BottomNav";
import Footer from "@/components/shared/Footer";
import StoreProvider from "@/redux/StoreProvider";
import { SITE, SITE_URL } from "@/lib/site";
import { ResponsiveToaster } from "@/components/shared/ResponsiveToaster";
import MetaPixel from "@/components/shared/MetaPixel";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  // Meta (Facebook) Business domain verification.
  other: {
    "facebook-domain-verification": "bysayionv2kpgzanh4pbpo0n6unml0",
  },
  title: {
    default: "সুলতান বাজার — রান্নাঘরের বিশ্বস্ত সঙ্গী",
    template: "%s | সুলতান বাজার"
  },
  description: "সুলতান বাজার থেকে ১০০% প্রাকৃতিক মশলা, খাঁটি তেল এবং রান্নার প্রয়োজনীয় পণ্য কিনুন। স্বাদে খাঁটি, মানে নিখুঁত — সারা বাংলাদেশে দ্রুত হোম ডেলিভারি।",
  keywords: [
    "সুলতান বাজার", "Sultan Bazar", "প্রাকৃতিক মশলা", "খাঁটি মশলা", 
    "খাঁটি সরিষার তেল", "রান্নার উপকরণ", "অনলাইন বাজার", 
    "খাঁটি খাবার বাংলাদেশ", "ঢাকায় অনলাইন গ্রোসারি", "এএসআর গ্লোবাল ট্রেড"
  ],
  authors: [{ name: "Sultan Bazar" }],
  creator: "Sultan Baazar",
  publisher: "Sultan Bazar",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  openGraph: {
    title: "সুলতান বাজার — রান্নাঘরের বিশ্বস্ত সঙ্গী",
    description: "১০০% প্রাকৃতিক মশলা, খাঁটি তেল এবং রান্নার প্রয়োজনীয় পণ্য। স্বাদে খাঁটি, মানে নিখুঁত।",
    url: SITE_URL,
    siteName: "সুলতান বাজার",
    images: [
      {
        url: "/assets/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "সুলতান বাজার — রান্নাঘরের বিশ্বস্ত সঙ্গী",
      },
    ],
    locale: "bn_BD",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "সুলতান বাজার — রান্নাঘরের বিশ্বস্ত সঙ্গী",
    description: "১০০% প্রাকৃতিক মশলা, খাঁটি তেল এবং রান্নার প্রয়োজনীয় পণ্য। স্বাদে খাঁটি, মানে নিখুঁত।",
    images: ["/assets/og-image.jpg"],
  },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: '32x32', type: 'image/png' },
    ],
    apple: [
      { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
}


const siteSchema = [
  {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${SITE_URL}/#organization`,
    name: SITE.name,
    alternateName: SITE.nameEn,
    legalName: SITE.legalName,
    url: SITE_URL,
    logo: SITE.logo,
    email: SITE.email,
    telephone: SITE.phone,
    sameAs: SITE.social,
  },
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    url: SITE_URL,
    name: SITE.name,
    inLanguage: "bn-BD",
    publisher: { "@id": `${SITE_URL}/#organization` },
  },
  {
    "@context": "https://schema.org",
    "@type": "GroceryStore",
    "@id": `${SITE_URL}/#store`,
    name: SITE.name,
    url: SITE_URL,
    image: SITE.ogImage,
    telephone: SITE.phone,
    email: SITE.email,
    priceRange: "৳৳",
    paymentAccepted: "Cash on Delivery",
    areaServed: { "@type": "Country", name: "Bangladesh" },
    address: {
      "@type": "PostalAddress",
      streetAddress: SITE.address.street,
      addressLocality: SITE.address.city,
      postalCode: SITE.address.postalCode,
      addressCountry: SITE.address.country,
    },
    parentOrganization: { "@id": `${SITE_URL}/#organization` },
  },
];

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="bn" suppressHydrationWarning>
      <body className="antialiased" suppressHydrationWarning>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(siteSchema) }} />
        <MetaPixel />
        <StoreProvider>
          <Navbar />
          <main className="pb-20 md:pb-0">{children}</main>
          <Footer />
          <BottomNav />
          <ResponsiveToaster />
        </StoreProvider>
      </body>
    </html>
  );
}
