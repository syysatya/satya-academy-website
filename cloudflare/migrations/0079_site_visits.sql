-- Website visitors for Admin → KPIs: only daily totals, nothing about the person (cloudflare/kpis.ts, public/visit.js).
CREATE TABLE IF NOT EXISTS site_visits (
  day TEXT PRIMARY KEY,                    -- YYYY-MM-DD, India time
  visitors INTEGER NOT NULL DEFAULT 0,     -- browsers seen that day (each counted once a day)
  month_new INTEGER NOT NULL DEFAULT 0     -- of those, seen for the first time that month
);
