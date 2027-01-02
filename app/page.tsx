import type { Metadata } from "next";
import Home from "@/components/studio/Home";
import HomepageStructuredData from "@/components/HomepageStructuredData";
import { loadSchedule } from "@/lib/studio/load";
import { homeMetadata } from "@/lib/studio/meta";

// Built once and shared by every visitor, then rebuilt at most every two minutes.
// Reading the address here would turn that off: see middleware.ts for ?city=eugene.
export const revalidate = 120;

export async function generateMetadata(): Promise<Metadata> {
  return homeMetadata(await loadSchedule("chicago"));
}

export default async function HomePage() {
  const schedule = await loadSchedule("chicago");
  return <><HomepageStructuredData city="chicago" schedule={schedule} /><Home schedule={schedule} /></>;
}
