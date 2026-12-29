import Link from "next/link";
import Image from "next/image";
import {ArrowRight} from "lucide-react";
import s from "../online-terrarium-workshop/workshop.module.css";
export default function MosaicFrameFeature(){return <Link className={s.feature} href="/online-mosaic-frame-workshop"><Image src="/images/online-mosaic-frames/orange-layout.jpg" width={130} height={130} unoptimized alt=""/><span><strong>Online mosaic frame workshop</strong><span>Three frame designs, one live class. Tickets from $83.66 with delivery to 60608. Other ZIP codes quoted separately.</span><b>Explore picture frames <ArrowRight size={17}/></b></span></Link>;}
