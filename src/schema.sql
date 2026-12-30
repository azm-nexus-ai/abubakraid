-- Apply once to a dedicated database. Keep these tables outside any public data API.
CREATE TABLE IF NOT EXISTS letter_subscriber (
 id uuid PRIMARY KEY,
 email text NOT NULL UNIQUE,
 version text NOT NULL,
 requested timestamptz NOT NULL DEFAULT now(),
 confirmed timestamptz,
 confirmation text UNIQUE,
 withdrawal text NOT NULL UNIQUE,
 last_request timestamptz NOT NULL DEFAULT now(),
 CHECK ((confirmed IS NULL) = (confirmation IS NOT NULL))
);
CREATE TABLE IF NOT EXISTS letter_dispatch (
 subscriber uuid REFERENCES letter_subscriber(id) ON DELETE CASCADE,
 issue text NOT NULL,
 sent timestamptz,
 PRIMARY KEY (subscriber,issue)
);
CREATE TABLE IF NOT EXISTS engagement_daily (
 day date NOT NULL DEFAULT current_date,
 event text NOT NULL CHECK (event IN ('article','project','draft','request','error','sent')),
 total integer NOT NULL DEFAULT 1,
 PRIMARY KEY (day,event)
);
CREATE OR REPLACE FUNCTION engagement_cleanup() RETURNS void LANGUAGE sql AS $$
 DELETE FROM letter_subscriber WHERE confirmed IS NULL AND requested <= now() - interval '24 hours';
 DELETE FROM engagement_daily WHERE day < current_date - 90;
$$;
REVOKE ALL ON letter_subscriber,letter_dispatch,engagement_daily FROM PUBLIC;
REVOKE ALL ON FUNCTION engagement_cleanup() FROM PUBLIC;
