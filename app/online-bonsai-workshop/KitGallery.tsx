"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import { bonsaiBooking, bonsaiDate, ficusInquiry, type BonsaiSession } from "@/lib/bonsaiSessions";
import { type BonsaiKit, kits, photoPath, money } from "./kits";
import s from "../online-terrarium-workshop/workshop.module.css";
import b from "./workshop.module.css";

function BookingLink({kit, session}: {kit: BonsaiKit; session?: BonsaiSession}) {
  return <a className={s.book} href={kit.bookable ? bonsaiBooking(kit.appointment, session?.start) : ficusInquiry(session)}
    {...(kit.bookable ? {target:"_blank", rel:"noopener noreferrer"} : {})}
    data-city="online" data-class-name={kit.name}
    aria-label={kit.bookable ? "Book " + kit.name + (session ? " for " + bonsaiDate(session) : "") + " in Acuity (opens in a new tab)" : "Ask the studio about Green Island Ficus delivery"}>
    {kit.bookable ? session ? "Book " + bonsaiDate(session) : "See dates & book" : "Ask about delivery"} <ArrowUpRight size={18} aria-hidden="true" />
  </a>;
}

export default function KitGallery({session}: {session?: BonsaiSession}) {
  const [kit, setKit] = useState(kits[0]);
  const [index, setIndex] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const change = (step: number) => setIndex(i => (i + step + kit.photos.length) % kit.photos.length);
  return <>
    <div className={s.grid}>
      {kits.map(item => <article key={item.key} className={s.kit}>
        <button type="button" className={s.image} aria-label={"Enlarge " + item.name + " photos"} aria-haspopup="dialog"
          onClick={() => {setIndex(0);setKit(item);dialog.current?.showModal();}}>
          <Image fill unoptimized src={photoPath + item.photos[0][0]} alt={item.photos[0][1]} style={{objectFit:"contain"}} />
          <span>{item.photos.length > 1 && item.photos.length + " photos"}<Expand size={16} aria-hidden="true" /></span>
        </button>
        <div className={s.caption}>
          <p className={s.eyebrow}>{item.type}</p>
          <h3 className={b.kitName}>{item.name}</h3>
          <p className={b.price}><strong>{item.bookable ? money(item.price) : "From " + money(item.price)}</strong>
            <span>{item.bookable ? "Class, complete kit & standard shipping" : "Plus delivery · final price by quote"}</span></p>
          <p className={s.description}>{item.description}</p>
          <p className={b.included}>{item.included}</p>
          {!item.bookable && <p className={b.restriction}>Unavailable for delivery to California, Alaska or Hawaii. Final ticket equals twice the kit, scissors and shipping cost. No payment is taken here.</p>}
          <BookingLink kit={item} session={session} />
        </div>
      </article>)}
    </div>
    <p className={b.photoNote}>Photos show representative trees before styling. Ceramic pots and supplies are included with the two bookable kits. Each tree’s shape and pot color will vary.</p>
    <dialog ref={dialog} className={s.viewer} aria-labelledby="bonsai-photo-title"
      onClick={e => {if(e.target===dialog.current)dialog.current.close();}}
      onKeyDown={e => {if(e.key==="ArrowLeft")change(-1);if(e.key==="ArrowRight")change(1);}}>
      <div className={s.inside}>
        <div className={s.viewerTop}><h3 id="bonsai-photo-title">{kit.name}</h3>
          <button type="button" aria-label="Close photos" onClick={()=>dialog.current?.close()}><X /></button>
        </div>
        <div className={s.fullImage}>
          <Image fill unoptimized src={photoPath+kit.photos[index][0]} alt={kit.photos[index][1]} style={{objectFit:"contain"}} />
          {kit.photos.length>1 && <>
            <button type="button" aria-label="Previous photo" onClick={()=>change(-1)}><ChevronLeft /></button>
            <button type="button" aria-label="Next photo" onClick={()=>change(1)}><ChevronRight /></button>
          </>}
        </div>
        <div className={s.viewerBottom}><strong>{kit.bookable ? money(kit.price) : "By quote"}</strong>
          <span aria-live="polite">{kit.photos.length>1 && (index+1)+" of "+kit.photos.length}</span>
          <BookingLink kit={kit} session={session} />
        </div>
      </div>
    </dialog>
  </>;
}
