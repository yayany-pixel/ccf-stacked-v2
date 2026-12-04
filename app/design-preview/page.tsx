import { notFound } from "next/navigation";
import type { Metadata } from "next";
import DesignPreviewFrame from "@/components/homepage/DesignPreviewFrame";

export const metadata: Metadata = {
  title: { absolute: "Cobalt & Clay — Homepage Design Review" },
  robots: { index: false, follow: false },
};

export default function DesignPreview({ searchParams }: { searchParams: { view?: string; city?: string } }) {
  // This review surface is omitted from production behavior when the theme migrates.
  if (process.env.CCF_DESIGN_PREVIEW !== "true") notFound();
  const view = ["mobile", "small-mobile", "tablet", "desktop"].includes(searchParams.view ?? "") ? searchParams.view! : "desktop";
  const width = view === "mobile" ? 390 : view === "small-mobile" ? 375 : view === "tablet" ? 768 : 1440;
  const city = searchParams.city === "eugene" ? "eugene" : "chicago";
  return <DesignPreviewFrame width={width} view={view} city={city} />;
}
