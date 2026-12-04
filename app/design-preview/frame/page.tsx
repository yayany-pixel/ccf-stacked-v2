import { notFound } from "next/navigation";
import type { Metadata } from "next";
import HomePageClient from "@/components/HomePageClient";
import { getHomepageData } from "@/lib/homepage/server";
import styles from "@/components/homepage/DesignPreviewFrame.module.css";

export const metadata: Metadata = { title: "Cobalt & Clay responsive preview", robots: { index: false, follow: false } };

export default async function PreviewFrame({ searchParams }: { searchParams: { city?: string } }) {
  if (process.env.CCF_DESIGN_PREVIEW !== "true") notFound();
  const data = await getHomepageData();
  return <div className={styles.reviewSurface}><HomePageClient initialData={data} initialCity={searchParams.city === "eugene" ? "eugene" : "chicago"} /></div>;
}
