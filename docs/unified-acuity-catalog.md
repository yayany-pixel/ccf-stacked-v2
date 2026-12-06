# Unified Acuity workshop catalog

The Acuity public appointment-type catalog, not the presentation manifest, determines class eligibility. The manifest is a set of ID-keyed marketing/photo overrides. New public classes receive a direct appointment-specific booking link; known unchanged classes retain their existing detail routes. The homepage keeps its intentional Turkish lamp family grouping; all variants remain individually bookable, and Events shows individual cards.

Both pages share the 60-day availability model, category, price and price unit. Catalog-only classes have no fabricated events or dates. Schedule failures are distinguished from an empty schedule. The catalog excludes private/one-off entries and expired flash-sale products. Set CCF_AI_HIDDEN_CLASS_IDS for additional explicitly hidden types. A public class with unresolved city is discoverable on both surfaces, clearly marked location to be confirmed rather than assigned to a studio.

Primary and secondary visual overrides are ID-keyed; existing local images are preferred, then the validated Acuity photo, then a neutral placeholder. Unknown/new classes do not require a deployment to appear. Catalog polling uses the existing five-minute Acuity cache and two-minute homepage refresh. Update marketing/photo overrides only when desired.

Run npm run test:catalog and npm run build; check live Acuity ID, price, category and no-dates parity on the deploy preview. Check private bookings and expired promotions are not exposed. No Acuity settings are changed.
