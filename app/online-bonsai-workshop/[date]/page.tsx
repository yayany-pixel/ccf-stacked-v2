import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { bonsaiSessions, bonsaiOrigin, bonsaiDate, bonsaiDeadline, bonsaiCutoff, bonsaiBooking } from "@/lib/bonsaiSessions";
import { kits } from "../kits";
import Workshop from "../Workshop";
export const revalidate = 300;
export const dynamicParams = false;
export const generateStaticParams = () => bonsaiSessions.map(s=>({date:s.slug}));
type Props={params:{date:string}};
function details(slug:string){
  const session=bonsaiSessions.find(s=>s.slug===slug);
  if(!session)notFound();
  const title="Online Bonsai Workshop | "+bonsaiDate(session,true);
  const description="Live online bonsai class on "+bonsaiDate(session,true)+" from 11 a.m. to 12:30 p.m. Central. Complete live tree kits with pruning shears and standard shipping. Book by "+bonsaiDeadline(session)+".";
  return {session,title,description,url:bonsaiOrigin+"/"+slug};
}
export function generateMetadata({params}:Props):Metadata{
  const {session,title,description,url}=details(params.date);
  return {title,description,alternates:{canonical:url},robots:{index:Date.parse(session.start)+90*60000>Date.now(),follow:true},
    openGraph:{title,description,url,type:"website",images:["/images/online-bonsai/ficus-detail.jpg"]},
    twitter:{card:"summary_large_image",title,description,images:["/images/online-bonsai/ficus-detail.jpg"]}};
}
export default function BonsaiDate({params}:Props){
  const {session,title,description,url}=details(params.date);
  const course={"@context":"https://schema.org","@type":"Course",name:title,description,url,
    provider:{"@type":"Organization",name:"Color Cocktail Factory",url:"https://colorcocktailfactory.com"},
    image:"https://colorcocktailfactory.com/images/online-bonsai/ficus-detail.jpg",
    hasCourseInstance:{"@type":"CourseInstance",courseMode:"online",startDate:session.start,endDate:session.start.replace("T11:00:","T12:30:"),duration:"PT90M",
      offers:kits.filter(k=>k.bookable).map(k=>({"@type":"Offer",name:k.name,price:k.price,priceCurrency:"USD",url:bonsaiBooking(k.appointment,session.start),validThrough:new Date(bonsaiCutoff(session)).toISOString()}))}};
  return <><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(course).replace(/</g,"\\u003c")}}/><Workshop session={session}/></>;
}
