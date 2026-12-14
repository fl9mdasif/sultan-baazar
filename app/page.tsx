
import type { Metadata } from "next";
import HomeAll from "@/components/home/Home.all";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function Home() {
  return (
    <>
      <HomeAll />
    </>
  );
}
