// TIDEBINDER hand-in: copy game/ + screenshots/ to the output dir and
// write dossier.json with the kit's buildDossier (vendor/makefun-game.ts).
import { cpSync, mkdirSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const root = dirname(fileURLToPath(import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR || "/output";

for (const part of ["game", "screenshots"]) {
  const src = join(root, part);
  if (!existsSync(src)) throw new Error(`missing ${part}/ beside main.ts`);
  mkdirSync(join(out, part), { recursive: true });
  cpSync(src, join(out, part), { recursive: true });
}

const dossier = buildDossier(root, {
  text_max_bytes: 163_840,
  screenshots: { max: 4, max_bytes: 262_144 },
});
writeFileSync(join(out, "dossier.json"), dossier);
console.log(`TIDEBINDER handed in: game + screenshots + dossier.json (${dossier.length} bytes) -> ${out}`);
