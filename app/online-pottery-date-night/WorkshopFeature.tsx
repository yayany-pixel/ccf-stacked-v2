import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { potteryDateKit as kit } from "@/lib/potteryDateKit";
import s from "../online-terrarium-workshop/workshop.module.css";

export default function PotteryDateFeature() {
  return <Link className={s.feature} href={kit.path} prefetch={false}>
    <Image src={kit.photo.path} width={190} height={143} sizes="190px" alt="" />
    <span>
      <strong>Pottery Wheel Date Night at Home</strong>
      <span>Make a ring dish for each other in a live online class from Chicago. One ticket covers two people and a mini wheel you keep.</span>
      <b>Explore the date night kit <ArrowRight size={17} aria-hidden /></b>
    </span>
  </Link>;
}
