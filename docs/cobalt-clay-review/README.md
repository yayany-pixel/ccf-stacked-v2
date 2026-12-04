# Cobalt & Clay — rendered design review

Reviewed December 4, 2026. These are captures of the implemented homepage, not generated page mockups.

## Open the design

- [Working homepage](https://deploy-preview-96--teal-concha-819f3e.netlify.app/)
- [Desktop review](https://deploy-preview-96--teal-concha-819f3e.netlify.app/design-preview?view=desktop)
- [Mobile review](https://deploy-preview-96--teal-concha-819f3e.netlify.app/design-preview?view=mobile)
- [Tablet review](https://deploy-preview-96--teal-concha-819f3e.netlify.app/design-preview?view=tablet&city=chicago)

## Desktop

1440 CSS-pixel viewport; overview capture includes the banner, finder, category drawings and opening class cards. The live review includes the rest of the page.

![Desktop homepage overview](desktop.jpg)

## Mobile

390 CSS-pixel viewport, downscaled by the browser capture for display. The live review includes the complete class cards and lower sections.

![Mobile welcome and class finder](mobile.jpg)

## Verified behavior

- Homepage content fits 1440, 768, 390 and 375 CSS-pixel widths without horizontal page overflow. Category tiles intentionally scroll horizontally on phones.
- Class grid uses four, two and one columns across those sizes.
- Search, category selection, budget ordering, city changes, mobile navigation, class details and progressive loading work in the preview.
- Chicago and Eugene retain separate prices, dates, ticket units and time zones.
- The date-night lamp selects its own offering instead of inheriting standard-lamp pricing.
- The next-48-hours filter returned 30 Chicago classes at review time, matching the scheduling feed.
- Relative dates use the server's verified schedule time and elapsed time, so a device clock error does not hide upcoming classes.
- Cookie preferences can be opened and dismissed in the actual homepage and isolated review.
- Both connected Netlify builds passed for code commit `3bca46ba9bb4476520de74373067b35f6994bbdd`; TypeScript and homepage/selection regression suites passed.

The original studio banner remains. Twenty-one coordinated class images are labeled as creative inspiration, with AI-created concept notes in class details. Original class photography remains on detail pages and on classes without matching concept art. Fifteen custom drawings form the category and decorative symbol set.

This is the separate draft preview in PR #96. Production migration has not been performed.
