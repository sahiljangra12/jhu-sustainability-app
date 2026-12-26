/* Green Jays settings.
   To switch on campus-wide totals, building leaderboards and quarterly reports:
   1. Create a free project at supabase.com
   2. Open SQL Editor, paste supabase/schema.sql, press Run
   3. Project Settings → API: copy the Project URL and the "anon public" key below
   The anon key is meant to be public; the database only accepts writes through log_entry(). */
window.GREENJAY_CONFIG = {
  SUPABASE_URL: "",
  SUPABASE_ANON_KEY: "",
  // Hide a building's numbers until at least this many people have logged there. A threshold lowers the risk of
  // singling someone out; it does not remove it. See docs/PRIVACY.md.
  MIN_PARTICIPANTS: 10,
  // Live conditions points
  PLACES: [
    { id: "hw",  name: "Homewood",       lat: 39.3299, lon: -76.6205 },
    { id: "eb",  name: "East Baltimore", lat: 39.2970, lon: -76.5925 }
  ]
};
