CREATE TABLE ccf_indexnow_receipts (
  path text PRIMARY KEY,
  revision text NOT NULL,
  accepted_at timestamptz NOT NULL DEFAULT now(),
  response_code integer NOT NULL CHECK (response_code IN (200,202))
);
