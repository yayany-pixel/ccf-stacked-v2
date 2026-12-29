import type {Metadata} from "next";
import {notFound} from "next/navigation";
import {frameSessions,frameDate,frameOrigin} from "@/lib/mosaicFrameSessions";
import Workshop from "../Workshop";
export const dynamicParams=false;
export const generateStaticParams=()=>frameSessions.map(s=>({date:s.slug}));
type Props={params:{date:string}};
function getSession(slug:string){const s=frameSessions.find(s=>s.slug===slug);if(!s)notFound();return s;}
export function generateMetadata({params}:Props):Metadata{const s=getSession(params.date);return {title:"Online Mosaic Frame Class | "+frameDate(s,true),description:"Planned live online picture-frame workshop on "+frameDate(s,true)+", 3–5 p.m. Central. Three mosaic kit designs. Registration opening soon.",alternates:{canonical:frameOrigin+"/"+s.slug}};}
export default function Page({params}:Props){return <Workshop session={getSession(params.date)}/>;}
