import type { Metadata } from "next";
import { bonsaiOrigin } from "@/lib/bonsaiSessions";
import Workshop from "./Workshop";
const title = "Online Bonsai Workshop with a Live Tree Kit";
const description = "Join a live 90-minute bonsai class with a Ficus, Hawaiian Umbrella or Dwarf Jade tree kit delivered to your door. Pruning shears and standard shipping included. From $175.";
export const revalidate = 300;
export const metadata: Metadata = {
  title, description, alternates: {canonical: bonsaiOrigin},
  openGraph: {title, description, url: bonsaiOrigin, type:"website", images:[{url:"/images/online-bonsai/ficus-detail.jpg",alt:"Green leaves on a live bonsai tree"}]},
  twitter: {card:"summary_large_image",title,description,images:["/images/online-bonsai/ficus-detail.jpg"]},
};
export default function OnlineBonsai(){return <Workshop />;}
