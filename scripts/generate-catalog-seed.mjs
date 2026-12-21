import fs from "node:fs";
const models = JSON.parse(
  fs.readFileSync(
    new URL("../src/game/real-models.json", import.meta.url),
    "utf8",
  ),
);
const q = (value) => `'${String(value).replaceAll("'", "''")}'`;
const values = models.map(
  (m, i) =>
    `(${[q(m.id), q(m.brand), q(m.name), q(m.category), m.reference, q(JSON.stringify({ yearFrom: m.yearFrom, yearTo: m.yearTo, simulated: true, image: `/cars/${i % 3}.svg` })) + "::jsonb"].join(",")})`,
);
fs.writeFileSync(
  new URL("../supabase/seed.sql", import.meta.url),
  "-- Real model names. Prices and gameplay attributes are simulated, not FIPE.\n-- Existing hosted catalogs require an explicit reviewed migration; no silent overwrite.\ninsert into public.vehicle_models(id,brand,name,category,reference_cents,attributes) values\n" +
    values.join(",\n") +
    "\non conflict(id) do nothing;\n",
);
