import type { Metadata } from "next";
import { FAQS } from "@/lib/faqs";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "সাধারণ জিজ্ঞাসা (FAQ)",
  description: "অর্ডার ট্র্যাকিং, ডেলিভারি চার্জ, পেমেন্ট, পণ্যের মান ও রিটার্ন সম্পর্কে সুলতান বাজারের সাধারণ প্রশ্নের উত্তর।",
  alternates: { canonical: "/faq" },
};

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "@id": `${SITE_URL}/faq#faq`,
  mainEntity: FAQS.map((faq) => ({
    "@type": "Question",
    name: faq.question,
    acceptedAnswer: { "@type": "Answer", text: faq.answer },
  })),
};

export default function FaqLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      {children}
    </>
  );
}
