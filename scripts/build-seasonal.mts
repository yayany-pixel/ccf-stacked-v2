import env from "@next/env";
import { build } from "esbuild";
import { pathToFileURL } from "node:url";

// The standalone poster documents do not load the Next app or its layout.
// Compile the same consent, tag and booking components for these pages only.
export function buildSeasonal(values: Record<string, string | undefined>, write = true) {
  return build({
    entryPoints: ["lib/occasions/bookingTracking.tsx"],
    outfile: "public/occasions/booking-tracking.js",
    bundle: true,
    minify: true,
    write,
    jsx: "automatic",
    target: "es2020",
    alias: { "next/navigation": "./lib/occasions/pageLocation.ts" },
    define: {
      "process.env.NODE_ENV": '"production"',
      "process.env": JSON.stringify({
        CCF_DESIGN_PREVIEW: ["deploy-preview", "branch-deploy"].includes(values.CONTEXT || "") ? "true" : "false",
        NEXT_PUBLIC_GA_ID_1: values.NEXT_PUBLIC_GA_ID_1,
        NEXT_PUBLIC_GOOGLE_ADS_ID: values.NEXT_PUBLIC_GOOGLE_ADS_ID,
        NEXT_PUBLIC_META_PIXEL_ID: values.NEXT_PUBLIC_META_PIXEL_ID,
        NEXT_PUBLIC_OPENAI_PIXEL_ID: values.NEXT_PUBLIC_OPENAI_PIXEL_ID,
      }),
    },
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { combinedEnv } = env.loadEnvConfig(process.cwd(), process.env.npm_lifecycle_event === "predev");
  await buildSeasonal(combinedEnv);
}
