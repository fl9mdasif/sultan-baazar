import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "গোপনীয়তা নীতি",
  description:
    "সুলতান বাজার আপনার ব্যক্তিগত তথ্য কীভাবে সংগ্রহ, ব্যবহার ও সুরক্ষিত রাখে তা জানুন।",
  alternates: { canonical: "/privacy-policy" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
