# Cobalt & Clay — production release

The owner approved the design and authorized migration on December 4, 2026. PR #96 was merged, and the production release was published successfully at 2:57 p.m. Pacific that day.

- Live homepage: https://colorcocktailfactory.com/
- PR: https://github.com/yayany-pixel/ccf-stacked-v2/pull/96
- Production commit: `f2deaee7df51a9612a6b88b7242aea2bc200d30d`
- Netlify production deploy: `6b1345125ecf12a1e9d74e02`
- Published timestamp: `2026-12-04T22:57:57.981Z`
- Released code matches the approved preview tree.

## Production verification

The new homepage and Eugene variant returned HTTP 200. The Cobalt & Clay marker, custom drawings, coordinated class imagery, font and original studio banner are present. Sampled artwork files loaded successfully. Desktop rendering was inspected in the live browser with no horizontal page overflow; the identical approved responsive code had already passed desktop, tablet and phone review.

Live UI checks confirmed Chicago date filtering (30 classes within 48 hours), search (two mosaic results), city switching, Eugene classes/prices/time zones, and navigation from the date-night card to its class page. The booking-location dialog opened with the existing correct Chicago and Eugene Acuity destinations. No reservation or purchase was submitted.

The homepage API reported verified catalog and availability data. At the verification snapshot Chicago had 37 classes, including 30 in the next 48 hours; Eugene had 17, including 14 in the next 48 hours. Date-night wheel prices were $55 for two in Chicago and $50 for two in Eugene. Counts and availability are live and will change.

The isolated design-review routes correctly returned 404 in production. Existing production security headers were retained. Gift-card pages, class detail content, class registry and booking destinations were preserved by the migration.

![Verified production homepage](production.jpg)

The earlier README and design captures document the review stage before this production release. This release record and screenshot are documentation only; they do not alter the production code.
