import type { Metadata } from "next";
import Home from "@/components/studio/Home";
import HomepageStructuredData from "@/components/HomepageStructuredData";
import { loadSchedule } from "@/lib/studio/load";
import { homeMetadata } from "@/lib/studio/meta";

export const revalidate = 120;

export async function generateMetadata(): Promise<Metadata> {
  return homeMetadata(await loadSchedule("eugene"));
}

export default async function EugenePage() {
  const schedule = await loadSchedule("eugene");
  return <><HomepageStructuredData city="eugene" schedule={schedule} /><Home schedule={schedule} /></>;
}
