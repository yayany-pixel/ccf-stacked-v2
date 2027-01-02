import localFont from "next/font/local";

/** Handjet is drawn from squares, like the logo: 7 KB for every weight. */
export const square = localFont({ src: "../../public/fonts/handjet-latin.woff2", display: "swap", variable: "--square", weight: "100 900", fallback: ["Arial Narrow", "Arial", "sans-serif"] });
export const plain = localFont({ src: "../../public/fonts/hanken-grotesk-latin.woff2", display: "swap", variable: "--plain", weight: "100 900", fallback: ["Helvetica Neue", "Arial", "sans-serif"] });
