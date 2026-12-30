"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { KitBooking } from "@/components/OnlineWorkshopCalendar";

type Region = "local" | "other" | "";
const Delivery = createContext<Region>("");

export function DeliveryChoice({ children }: { children: ReactNode }) {
  const [region, setRegion] = useState<Region>("");
  return <Delivery.Provider value={region}>
    <fieldset id="frame-delivery" className="my-6 scroll-mt-28 rounded-xl border border-current p-4">
      <legend className="px-2 font-semibold">Where should we ship your frame?</legend>
      <div className="flex flex-wrap gap-x-6">
        <label className="cursor-pointer py-3"><input type="radio" name="delivery" checked={region === "local"} onChange={() => setRegion("local")} /> ZIP 60608 · Delivery included</label>
        <label className="cursor-pointer py-3"><input type="radio" name="delivery" checked={region === "other"} onChange={() => setRegion("other")} /> Another ZIP · Get a quote</label>
      </div>
      <p aria-live="polite">{region === "other" ? "Choose a frame below and email us your ZIP code for a delivery quote before booking." : region ? "Choose a frame below to book at the listed price." : "Select a delivery area to continue."}</p>
    </fieldset>
    {children}
  </Delivery.Provider>;
}

export function FrameAction({quote, ...props}: {quote: string; appointment: number; name: string; className: string}) {
  const region = useContext(Delivery);
  if (region === "local") return <KitBooking {...props} />;
  return <a className={props.className} href={region ? quote : "#frame-delivery"}>
    {region ? "Request a delivery quote" : "Choose delivery ZIP"}
  </a>;
}
