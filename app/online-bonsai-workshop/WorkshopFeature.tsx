import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import b from "./workshop.module.css";
export default function BonsaiFeature(){
  return <Link className={b.feature} href="/online-bonsai-workshop">
    <Image src="/images/online-bonsai/jade-nursery.webp" width={130} height={130} unoptimized alt=""/>
    <span><strong>Online bonsai workshop</strong><span>A live tree kit, pruning shears and a Sunday class. From $245.80 with standard shipping.</span><b>Choose your tree <ArrowRight size={17} aria-hidden="true"/></b></span>
  </Link>;
}
