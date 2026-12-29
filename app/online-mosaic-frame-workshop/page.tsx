import type { Metadata } from "next";
import { frameOrigin } from "@/lib/mosaicFrameSessions";
import Workshop from "./Workshop";
const title="Online Mosaic Picture Frame Class | Kits Delivered";
const description="Make a mosaic picture frame in a live two-hour online class. Choose colorful ceramic bubbles, red chevrons or orange chevrons. Registration opening soon.";
export const metadata:Metadata={title,description,alternates:{canonical:frameOrigin},openGraph:{title,description,url:frameOrigin,images:["/images/online-mosaic-frames/frame-kit.jpg"]}};
export default function Page(){return <Workshop/>;}
