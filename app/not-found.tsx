import type { Metadata } from "next";
import Link from "next/link";
import Lost from "@/components/studio/Lost";

export const metadata: Metadata = { title: { absolute: "Page not found | Color Cocktail Factory" }, robots: { index: false, follow: true } };

export default function NotFound() {
  return <Lost title="We can’t quite reach that page.">
    <p>It may have moved, or it was never on the shelf. These are close by.</p>
    <nav aria-label="Popular pages"><Link href="/#workshops">See every class</Link><Link href="/activities/date-night-wheel">Date Night on the Wheel</Link><Link href="/gift-cards">Gift cards</Link><Link href="/private-events">Private parties</Link><Link href="/eugene">Our studio in Eugene</Link></nav>
  </Lost>;
}
