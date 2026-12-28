"use client";

import { terrariumBooking } from "@/lib/terrariumSessions";
import Image from "next/image";
import { useRef, useState } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import { type Kit, kits, photoPath, priceLabel } from "./kits";
import s from "./workshop.module.css";

const filters: Record<string, (kit: Kit) => boolean> = {
  "All 9 kits": () => true,
  "Under $100": kit => kit.price < 100,
  "Air plants": kit => kit.type === "Air plants",
  "Tropical & moss": kit => kit.type === "Tropical plants" || kit.type === "Live moss",
  "Sets of three": kit => !!kit.trio,
};

type Selection = {start: string; label: string};

function BookingLink({ kit, selection }: { kit: Kit; selection?: Selection }) {
  return (
    <a className={s.book} href={terrariumBooking(kit.appointment, selection?.start)}
      target="_blank" rel="noopener noreferrer" data-city="online" data-class-name={kit.name}
      aria-label={"Book " + kit.name + (selection ? " for " + selection.label : "") + " in Acuity (opens in a new tab)"}>
      {selection ? "Book " + selection.label : "See dates & book"} <ArrowUpRight size={18} aria-hidden="true" />
    </a>
  );
}

export default function KitGallery({ selection }: { selection?: Selection }) {
  const [filter, setFilter] = useState(Object.keys(filters)[0]);
  const [kit, setKit] = useState(kits[0]);
  const [index, setIndex] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const results = kits.filter(filters[filter]);
  const change = (step: number) => setIndex(i => (i + step + kit.photos.length) % kit.photos.length);

  return (
    <>
      <div className={s.filters} role="group" aria-label="Filter kits">
        {Object.keys(filters).map(label => (
          <button key={label} type="button" aria-pressed={label === filter} onClick={() => setFilter(label)}>{label}</button>
        ))}
      </div>
      <span className="sr-only" role="status">{results.length} kits shown</span>
      <div className={s.grid}>
        {results.map(item => (
          <article className={s.kit} key={item.appointment}>
            <button type="button" className={s.image} aria-label={"Enlarge " + item.name + " photos"} aria-haspopup="dialog"
              onClick={() => { setIndex(0); setKit(item); dialog.current?.showModal(); }}>
              <Image src={photoPath + item.photos[0][0]} alt={item.photos[0][1]} fill unoptimized
                style={{ objectFit: item.type === "Air plants" ? "contain" : "cover" }} />
              <span>{item.photos.length > 1 && item.photos.length + " photos"}<Expand size={16} aria-hidden="true" /></span>
            </button>
            <div className={s.caption}>
              <p className={s.eyebrow}>{item.tier ? item.tier + " · " : ""}{item.type}{item.trio && " · Set of 3"}</p>
              <div className={s.heading}><h3>{item.name}</h3><strong>{priceLabel(item.price)}</strong></div>
              <p className={s.description}>{item.description}</p>
              <BookingLink selection={selection} kit={item} />
            </div>
          </article>
        ))}
      </div>
      <dialog className={s.viewer} ref={dialog} aria-labelledby="photo-title"
        onClick={event => { if (event.target === dialog.current) dialog.current.close(); }}
        onKeyDown={event => {
          if (event.key === "ArrowLeft") change(-1);
          if (event.key === "ArrowRight") change(1);
        }}>
        <div className={s.inside}>
          <div className={s.viewerTop}>
            <h3 id="photo-title">{kit.name}</h3>
            <button type="button" aria-label="Close photos" onClick={() => dialog.current?.close()}><X /></button>
          </div>
          <div className={s.fullImage}>
            <Image src={photoPath + kit.photos[index][0]} alt={kit.photos[index][1]} unoptimized fill style={{objectFit:"contain"}} />
            {kit.photos.length > 1 && <>
              <button type="button" aria-label="Previous photo" onClick={() => change(-1)}><ChevronLeft /></button>
              <button type="button" aria-label="Next photo" onClick={() => change(1)}><ChevronRight /></button>
            </>}
          </div>
          <div className={s.viewerBottom}>
            <strong>{priceLabel(kit.price)}</strong>
            <span aria-live="polite">{kit.photos.length > 1 && (index + 1) + " of " + kit.photos.length}</span>
            <BookingLink selection={selection} kit={kit} />
          </div>
        </div>
      </dialog>
    </>
  );
}
