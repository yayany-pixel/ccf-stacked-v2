import { notFound } from "next/navigation";
import { KidsCityPage } from "@/components/kids/KidsPage";
import { kidsMetadata, kidsSchedule } from "@/lib/kids";
import { loadSchedule } from "@/lib/studio/load";

export const revalidate = 300;
export const dynamicParams = false;
export function generateStaticParams() { return [{ city: "chicago" }, { city: "eugene" }]; }
export function generateMetadata({ params }: { params: { city: string } }) {
  if (params.city !== "chicago" && params.city !== "eugene") notFound();
  return kidsMetadata(params.city, false);
}
export default async function Page({ params }: { params: { city: string } }) {
  if (params.city !== "chicago" && params.city !== "eugene") notFound();
  return <KidsCityPage city={params.city} birthday={false} open={kidsSchedule(await loadSchedule(params.city))} />;
}
