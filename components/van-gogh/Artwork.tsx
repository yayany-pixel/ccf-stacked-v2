"use client";

import { useRef } from "react";
import Image from "next/image";
import { Maximize2, X } from "lucide-react";
import s from "./Workshop.module.css";

type Painting = { url: string; alt: string; width: number; height: number };

export default function Artwork({ painting }: { painting: Painting }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const image = { src: painting.url, width: painting.width, height: painting.height, unoptimized: true };
  return <>
    <button type="button" className={s.enlarge} aria-label="View the full painting" aria-haspopup="dialog"
      onClick={() => dialog.current?.showModal()}>
      <Image {...image} alt={painting.alt} priority />
      <span><Maximize2 size={16} aria-hidden />Full painting</span>
    </button>
    <dialog ref={dialog} aria-label="Van Gogh Visits Chicago painting" className={s.lightbox}
      onClick={event => { if (event.target === dialog.current) dialog.current.close(); }}>
      <button type="button" aria-label="Close painting" onClick={() => dialog.current?.close()}>
        <X size={24} aria-hidden />
      </button>
      <Image {...image} alt={painting.alt} />
    </dialog>
  </>;
}
