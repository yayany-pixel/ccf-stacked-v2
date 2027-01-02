import type { StudioCity } from "./schedule";

export type MenuLink = { href: string; label: string };

/** One menu for the whole site. On the homepage the first links jump down the page. */
export function menuFor(city: StudioCity, home = false): MenuLink[] {
  const eugene = city === "eugene", root = home ? "" : eugene ? "/eugene" : "/";
  return [
    { href: `${root}#workshops`, label: "Classes" },
    { href: eugene ? "/eugene/kids-pottery-classes" : "/kids", label: "Kids and families" },
    { href: `${root}#private-party`, label: "Private parties" },
    { href: eugene ? "/eugene/gift-cards" : "/gift-cards?city=chicago", label: "Gift cards" },
    { href: `${root}#our-studios`, label: "Visit" },
    { href: "/events?city=virtual", label: "Live online" },
    { href: "/blog", label: "Journal" },
    { href: "/teach", label: "Teach with us" },
  ];
}
