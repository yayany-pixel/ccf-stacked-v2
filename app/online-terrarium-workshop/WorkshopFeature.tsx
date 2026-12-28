import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import s from "./workshop.module.css";

export default function WorkshopFeature() {
  return (
    <Link className={s.feature} href="/online-terrarium-workshop">
      <Image width={130} height={130} unoptimized src="/images/online-terrariums/Glasshouse-Open-Door.jpg" alt="" />
      <span><strong>Online terrarium workshop</strong>
        <span>One live class, nine kit designs. From $87.80 with shipping included.</span>
        <b>Explore the kits <ArrowRight size={17} aria-hidden="true" /></b>
      </span>
    </Link>
  );
}
