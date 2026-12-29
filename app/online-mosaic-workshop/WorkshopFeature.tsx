import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { kits, photoPath, price, settings, workshopPath } from "./kits";
import s from "../online-terrarium-workshop/workshop.module.css";

export default function MosaicTrivetFeature() {
  return <Link className={s.feature} href={workshopPath}>
    <Image src={photoPath + kits[1].image} width={130} height={130} unoptimized alt="" />
    <span>
      <strong>Online mosaic trivet workshop</strong>
      <span>Choose from {kits.length} designs and join us live from home. {price} includes a kit and delivery to {settings.deliveryZip}. Get a quote for other ZIP codes.</span>
      <b>See designs and dates <ArrowRight size={17} aria-hidden /></b>
    </span>
  </Link>;
}
