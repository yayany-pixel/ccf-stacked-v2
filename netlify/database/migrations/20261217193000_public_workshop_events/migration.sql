CREATE TABLE public_workshop_events (
  slug text PRIMARY KEY,
  starts_at timestamptz NOT NULL,
  ends_at timestamptz NOT NULL,
  verified_at timestamptz NOT NULL,
  event jsonb NOT NULL
);

CREATE INDEX public_workshop_events_starts_at_idx ON public_workshop_events (starts_at);
