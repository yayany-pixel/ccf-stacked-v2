import type { Metadata } from "next";
import { KidsHub } from "@/components/kids/KidsPage";
import { kidsSchedule, KIDS_PHOTO } from "@/lib/kids";
import { loadSchedule } from "@/lib/studio/load";

export const revalidate = 300;
export const metadata: Metadata = {
  title: "Kids Pottery Classes & Birthday Parties",
  description: "Kids wheel throwing, parent-and-child clay classes and pottery birthday parties at Color Cocktail Factory in Chicago and Eugene. Choose your experience and city.",
  alternates: { canonical: "https://colorcocktailfactory.com/kids" },
  openGraph: { title: "Kids & Birthdays | Color Cocktail Factory", description: "Big ideas. Little hands. Explore kids pottery and creative birthdays in Chicago and Eugene.", url: "https://colorcocktailfactory.com/kids", images: [KIDS_PHOTO], type: "website" },
};

export default async function Page() {
  const schedules = await Promise.all([loadSchedule("chicago"), loadSchedule("eugene")]);
  return <KidsHub open={schedules.flatMap(schedule => kidsSchedule(schedule) ?? [])} />;
}
