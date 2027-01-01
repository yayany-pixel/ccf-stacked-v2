import { createPortal } from "react-dom";
import { createRoot } from "react-dom/client";
import BookingAnalytics from "@/components/BookingAnalytics";
import GoogleAnalytics from "@/components/GoogleAnalytics";
import MetaPixel from "@/components/MetaPixel";
import OpenAIPixel from "@/components/OpenAIPixel";
import PrivacyPreferences from "@/components/PrivacyPreferences";
import { OPEN_PRIVACY_EVENT } from "@/lib/privacy";

const host = document.getElementById("poster-booking");
if (host) {
  createRoot(host).render(<>
    {process.env.CCF_DESIGN_PREVIEW !== "true" && <>
      <GoogleAnalytics />
      <BookingAnalytics />
      <MetaPixel />
      <OpenAIPixel />
    </>}
    <button className="plain" type="button" onClick={() => window.dispatchEvent(new Event(OPEN_PRIVACY_EVENT))}>
      Cookie settings
    </button>
    {createPortal(<PrivacyPreferences />, document.body)}
  </>);
}
