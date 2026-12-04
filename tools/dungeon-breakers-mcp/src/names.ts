import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { FOLDERS, listNotes } from "./vault.ts";

export const DATA_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../data/names");

/** Ancestries known to the generator. `label` is the vault's French name. */
export const ANCESTRIES = [
  { id: "android", label: "Android", aliases: ["androïde", "androide"] },
  { id: "clank", label: "Clank", aliases: [] },
  { id: "drakona", label: "Drakona", aliases: [] },
  { id: "dwarf", label: "Nain", aliases: ["nain", "naine"] },
  { id: "elf", label: "Elfe", aliases: ["elfe", "elves"] },
  { id: "faerie", label: "Faerie", aliases: ["fée", "fee", "fairy"] },
  { id: "faun", label: "Faune", aliases: ["faune"] },
  { id: "firbolg", label: "Firbolg", aliases: [] },
  { id: "fungril", label: "Fungril", aliases: [] },
  { id: "galapa", label: "Galapa", aliases: [] },
  { id: "giant", label: "Géant", aliases: ["géant", "geant"] },
  { id: "gnome", label: "Gnome", aliases: [] },
  { id: "goblin", label: "Gobelin", aliases: ["gobelin"] },
  { id: "goular", label: "Goular", aliases: [] },
  { id: "halfling", label: "Halfelin", aliases: ["halfelin"] },
  { id: "human", label: "Humain", aliases: ["humain", "humaine"] },
  { id: "infernis", label: "Infernis", aliases: [] },
  { id: "katari", label: "Katari", aliases: [] },
  { id: "lithoid", label: "Lithoïde", aliases: ["lithoïde", "lithoide"] },
  { id: "orc", label: "Orc", aliases: ["orque"] },
  { id: "pixar", label: "Pixar", aliases: [] },
  { id: "ribbet", label: "Ribbet", aliases: [] },
  { id: "saurak", label: "Saurak", aliases: [] },
  { id: "scifi", label: "Sci-fi (cyberpunk)", aliases: ["cyberpunk", "sci-fi"] },
  { id: "simiah", label: "Simiah", aliases: [] },
  { id: "thriik", label: "Thriik", aliases: [] },
  { id: "voidborn", label: "Voidborn", aliases: ["né-du-vide", "ne-du-vide"] },
] as const;

export type AncestryId = (typeof ANCESTRIES)[number]["id"];
export const ANCESTRY_IDS = ANCESTRIES.map((a) => a.id) as [AncestryId, ...AncestryId[]];
export const GENDERS = ["male", "female", "neutral"] as const;
export type Gender = (typeof GENDERS)[number];

type Gendered = Record<Gender, string[]>;
type NameTable = { first: Gendered; last: string[] | Gendered };

export function resolveAncestry(input: string): AncestryId | null {
  const key = input.trim().toLowerCase();
  const hit = ANCESTRIES.find(
    (a) => a.id === key || a.label.toLowerCase() === key || (a.aliases as readonly string[]).includes(key),
  );
  return hit?.id ?? null;
}

const cache = new Map<AncestryId, NameTable>();

export function loadTable(id: AncestryId): NameTable {
  const cached = cache.get(id);
  if (cached) return cached;
  const file = path.join(DATA_DIR, `${id}.json`);
  if (!existsSync(file)) throw new Error(`No name table for "${id}" (expected ${file}).`);
  const raw = JSON.parse(readFileSync(file, "utf8")) as Partial<NameTable>;
  const table: NameTable = {
    first: { male: [], female: [], neutral: [], ...raw.first },
    last: raw.last ?? [],
  };
  cache.set(id, table);
  return table;
}

/** First names and full names already used by characters in the vault. */
function existingNames(): Set<string> {
  const names = new Set<string>();
  for (const p of listNotes(FOLDERS.characters)) {
    const full = path.basename(p, ".md").toLowerCase();
    names.add(full);
    names.add(full.split(/\s+/)[0]);
  }
  return names;
}

export type GenerateOptions = {
  ancestry: AncestryId;
  gender?: Gender | "any";
  count?: number;
  /** Skip names whose full name or first name matches a character note in the vault. */
  avoidExisting?: boolean;
  random?: () => number;
};

export function generateNames(opts: GenerateOptions): string[] {
  const table = loadTable(opts.ancestry);
  const rand = opts.random ?? Math.random;
  const pick = <T>(xs: readonly T[]): T => xs[Math.floor(rand() * xs.length)];
  const count = Math.max(1, Math.min(opts.count ?? 5, 50));
  const taken = opts.avoidExisting === false ? new Set<string>() : existingNames();

  const genders = (opts.gender && opts.gender !== "any" ? [opts.gender] : GENDERS).filter(
    (g) => table.first[g].length > 0,
  );
  if (genders.length === 0) {
    throw new Error(`The "${opts.ancestry}" table has no ${opts.gender ?? ""} first names. Add some to data/names/${opts.ancestry}.json.`);
  }

  const out = new Set<string>();
  for (let attempt = 0; out.size < count && attempt < count * 50; attempt++) {
    const gender = pick(genders);
    const first = pick(table.first[gender]);
    const lastPool = Array.isArray(table.last) ? table.last : table.last[gender].length ? table.last[gender] : [];
    const full = lastPool.length ? `${first} ${pick(lastPool)}` : first;
    if (taken.has(full.toLowerCase()) || taken.has(first.toLowerCase())) continue;
    out.add(full);
  }
  return [...out];
}
