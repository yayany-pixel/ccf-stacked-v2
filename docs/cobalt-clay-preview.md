# Cobalt & Clay homepage preview

A separate homepage design review for Color Cocktail Factory. The live production homepage is not replaced until this draft is approved and migrated.

## Direction

Porcelain white (#fcfbf7), cobalt (#254c88), blue ink (#183459), a small amount of warm studio texture, Cormorant Garamond headings, and custom ink drawings inspired by the owner’s blue-and-white ceramic references. This is a contemporary studio theme, not a claim of reproducing a particular historic regional ceramic tradition.

## Homepage

- Retains the existing real studio photograph in the banner.
- One city/date/search finder and a horizontal family of ceramic category tiles.
- Four columns on desktop, two on tablet, one on mobile; eight varied opening classes with more available on demand.
- Consistent class-specific image treatments, clear title, duration, next session, verified ticket price/unit, details and date link.
- Quiet sections for making, gift cards, private parties, kids and both studios; a simpler homepage footer.
- Original class photographs remain on detail pages and for classes without a matching concept image.

## Artwork

21 generated images, 1000 × 750 WebP, with their exact prompts in `public/images/cobalt-clay/artwork-prompts.json`. They are explicitly presented as creative inspiration; expanded details identify the AI-created nature. They do not promise a specific finished piece or included firing/glazing. Unfired wheel pieces remain unglazed, live plants remain green, glass remains translucent. Fifteen original code-native drawings are in `components/homepage/CeramicIllustration.tsx`.

## Behavior

The actual catalog, eligibility, city mapping, appointment IDs and booking providers remain the source of truth. No review quotes, seats-left claims or prices were copied from the mockups. The old inferred higher former-price formula was removed. A sale price requires a matching verified promotion. Grouped lamp results narrow to the requested variant before date/price filtering. Failed refreshes clear nested variant prices and dates too. City and filter resets clear conflicting URL state.

## Review surface

`/design-preview?view=desktop`, `?view=tablet` and `?view=mobile` render the same homepage at 1440, 768 and 390 CSS pixels. The review routes return 404 on production builds. Only these preview-build routes permit same-origin framing; normal pages and production retain their framing restrictions. Preview page metadata is noindex.

## Validation

- `npm run test:homepage`
- `node --import tsx tests/homepage-selection.ts`
- `npx tsc --noEmit --pretty false`
- `CONTEXT=deploy-preview npm run build`
- Browser inspection and responsive interaction review recorded in the pull request.
