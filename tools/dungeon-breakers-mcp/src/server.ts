#!/usr/bin/env node
import path from "node:path";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import {
  adversaryFromStatblock,
  adversaryGuidelines,
  renderAdversary,
  scaleAdversary,
  validateAdversary,
  type Adversary,
} from "./daggerheart/adversary.ts";
import { environmentGuidelines, renderEnvironment, validateEnvironment, type Environment } from "./daggerheart/environment.ts";
import { itemGuidelines, renderEquipment, TRAITS, validateEquipment, type Equipment } from "./daggerheart/items.ts";
import { FEATURE_TYPES, RANGES, type Issue } from "./daggerheart/style.ts";
import { ADVERSARY_TYPES, ENVIRONMENT_TYPES, type Tier } from "./daggerheart/tables.ts";
import { ANCESTRIES, GENDERS, generateNames, resolveAncestry } from "./names.ts";
import { FOLDERS, findNote, listNotes, parseStatblock, readNote, writeNote } from "./vault.ts";

const server = new McpServer({ name: "driftways", version: "0.1.0" });

type ToolResult = { content: Array<{ type: "text"; text: string }>; isError?: boolean };
const json = (data: unknown, isError = false): ToolResult => ({
  content: [{ type: "text", text: typeof data === "string" ? data : JSON.stringify(data, null, 2) }],
  ...(isError ? { isError } : {}),
});
const fail = (err: unknown): ToolResult => json(err instanceof Error ? err.message : String(err), true);

const tier = z.number().int().min(1).max(4).describe("Tier 1-4 (party levels 1, 2-4, 5-7, 8-10).");
const writeOpts = {
  dryRun: z.boolean().default(false).describe("Validate and render without writing the note."),
  overwrite: z.boolean().default(false).describe("Replace an existing note with the same name."),
};
const feature = z.object({
  name: z.string().min(1).describe('Feature name, e.g. "Momentum" or "Minion (4)".'),
  type: z.enum(FEATURE_TYPES),
  desc: z.string().min(1).describe("Rules text in English, present tense, bold damage dice: **2d8+3**."),
});

/** Saves a validated stat block unless it has errors; returns issues and where it went. */
function save(folder: string, name: string, issues: Issue[], render: () => string, opts: { dryRun: boolean; overwrite: boolean }): ToolResult {
  const errors = issues.filter((i) => i.level === "error");
  if (errors.length) return json({ written: false, issues }, true);
  const res = writeNote(folder, name, render(), opts);
  return json({
    written: res.written,
    path: res.path,
    issues,
    ...(res.written ? {} : { content: res.content }),
  });
}

// ─── Names ──────────────────────────────────────────────────────────────────

server.registerTool(
  "list_ancestries",
  { description: "List the ancestries the name generator knows (ids, French labels, aliases)." },
  async () => json(ANCESTRIES),
);

server.registerTool(
  "generate_names",
  {
    description:
      "Random character names for an ancestry and gender, from the tables in tools/driftways-mcp/data/names. Use ancestry 'scifi' for cyberpunk names. Skips names already used by character notes in the vault.",
    inputSchema: {
      ancestry: z.string().describe("Ancestry id or French label (human/humain, dwarf/nain, goblin/gobelin, scifi…). See list_ancestries."),
      gender: z.enum([...GENDERS, "any"]).default("any"),
      count: z.number().int().min(1).max(50).default(5),
      avoidExisting: z.boolean().default(true).describe("Skip first/full names used by notes in 2. Univers/Personnages."),
    },
  },
  async ({ ancestry, gender, count, avoidExisting }) => {
    const id = resolveAncestry(ancestry);
    if (!id) return json(`Unknown ancestry "${ancestry}". Known: ${ANCESTRIES.map((a) => a.id).join(", ")}.`, true);
    try {
      return json(generateNames({ ancestry: id, gender, count, avoidExisting }));
    } catch (err) {
      return fail(err);
    }
  },
);

// ─── Adversaries ────────────────────────────────────────────────────────────

server.registerTool(
  "adversary_guidelines",
  {
    description:
      "Benchmarks and design guidance for a Daggerheart adversary of a given tier and type: stat ranges, example damage, role notes, feature library, Stress/Fear costs, HP guide, encounter advice. Call this before create_adversary.",
    inputSchema: { tier, type: z.enum(ADVERSARY_TYPES) },
  },
  async ({ tier: t, type }) => json(adversaryGuidelines(t as Tier, type)),
);

server.registerTool(
  "create_adversary",
  {
    description:
      "Validate a Daggerheart adversary against the benchmarks and the stat block style guide, then write it as a BeastVault note in 3. Mécaniques/Adversaries. Errors block writing; warnings are returned for you to fix or justify. Write all stat block text in English.",
    inputSchema: {
      name: z.string().min(1),
      tier,
      type: z.enum(ADVERSARY_TYPES),
      hordePerHp: z.number().int().min(1).optional().describe('Horde only: creatures per HP, rendered "Horde (X/HP)".'),
      desc: z.string().min(1).describe("One or two sentences: what the PCs see."),
      motives: z.array(z.string()).describe('Motives & Tactics, e.g. ["Ambush", "Steal supplies"].'),
      difficulty: z.number().int(),
      thresholds: z.object({ major: z.number().int(), severe: z.number().int() }).optional().describe("Omit for Minions."),
      hp: z.number().int().min(1),
      stress: z.number().int().min(0),
      atk: z.number().int().describe("Attack modifier, e.g. 2 for +2."),
      weapon: z.string().min(1).describe("Standard attack name: Claws, Pulse Rifle…"),
      range: z.enum(RANGES),
      damage: z.string().describe('Dice pool like "2d8+3", or a flat number for Minions.'),
      damageType: z.enum(["phy", "mag"]).default("phy"),
      experiences: z.array(z.object({ name: z.string(), bonus: z.number().int() })).default([]),
      features: z.array(feature).default([]),
      ...writeOpts,
    },
  },
  async ({ dryRun, overwrite, ...input }) => {
    try {
      const a = input as Adversary;
      return save(FOLDERS.adversaries, a.name, validateAdversary(a), () => renderAdversary(a), { dryRun, overwrite });
    } catch (err) {
      return fail(err);
    }
  },
);

server.registerTool(
  "scale_adversary",
  {
    description:
      "Re-tier an existing adversary note with the per-role scaling deltas (Difficulty, thresholds, HP, Stress, ATK, damage, Minion/Horde features, roll Difficulties in features). Writes a new note; lists features to review by hand.",
    inputSchema: {
      source: z.string().describe("Adversary note file name or stat block name."),
      tier,
      newName: z.string().optional().describe('Name of the scaled adversary. Default: "<name> (Tier N)".'),
      ...writeOpts,
    },
  },
  async ({ source, tier: t, newName, dryRun, overwrite }) => {
    try {
      const rel = findNote(FOLDERS.adversaries, source);
      if (!rel) return json(`No adversary "${source}" in ${FOLDERS.adversaries}.`, true);
      const block = parseStatblock(readNote(rel));
      if (!block) return json(`${rel} has no daggerheart stat block.`, true);
      const { adversary, changes, review } = scaleAdversary(adversaryFromStatblock(block), t as Tier);
      adversary.name = newName ?? `${adversary.name} (Tier ${t})`;
      const result = save(FOLDERS.adversaries, adversary.name, validateAdversary(adversary), () => renderAdversary(adversary), {
        dryRun,
        overwrite,
      });
      const payload = JSON.parse(result.content[0].text);
      return json({ source: rel, changes, review, ...payload }, result.isError);
    } catch (err) {
      return fail(err);
    }
  },
);

// ─── Environments ───────────────────────────────────────────────────────────

server.registerTool(
  "environment_guidelines",
  {
    description:
      "Design guidance for a Daggerheart environment of a given tier and type: Difficulty range, what the type is for, the four kinds of environment features, cost and ordering rules.",
    inputSchema: { tier, type: z.enum(ENVIRONMENT_TYPES) },
  },
  async ({ tier: t, type }) => json(environmentGuidelines(t as Tier, type)),
);

server.registerTool(
  "create_environment",
  {
    description:
      "Validate a Daggerheart environment and write it as a BeastVault note in 3. Mécaniques/Environments. Write all stat block text in English.",
    inputSchema: {
      name: z.string().min(1),
      tier,
      type: z.enum(ENVIRONMENT_TYPES),
      desc: z.string().min(1),
      impulses: z.array(z.string()),
      difficulty: z.number().int(),
      adversaries: z
        .array(z.object({ group: z.string().optional(), members: z.array(z.string()).min(1) }))
        .default([])
        .describe('Potential adversaries, e.g. [{group: "Scavs", members: ["Scav\'", "Scavenger Bot"]}, {members: ["Spy"]}].'),
      features: z.array(feature.extend({ flavor: z.string().optional().describe("GM prompt questions.") })).default([]),
      ...writeOpts,
    },
  },
  async ({ dryRun, overwrite, ...input }) => {
    try {
      const e = input as Environment;
      return save(FOLDERS.environments, e.name, validateEnvironment(e), () => renderEnvironment(e), { dryRun, overwrite });
    } catch (err) {
      return fail(err);
    }
  },
);

// ─── Items ──────────────────────────────────────────────────────────────────

server.registerTool(
  "item_guidelines",
  {
    description: "Design tables and rules for Daggerheart weapons (damage by tier/range/burden, features), armor (thresholds, Armor Score), items and consumables.",
    inputSchema: { kind: z.enum(["weapon", "armor", "item", "consumable"]), tier: tier.optional() },
  },
  async ({ kind, tier: t }) => json(itemGuidelines(kind, t as Tier | undefined)),
);

const itemFeature = z.object({ name: z.string().min(1), desc: z.string().min(1) });
const equipment = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("weapon"),
    name: z.string().min(1),
    tier,
    category: z.enum(["Primary", "Secondary"]),
    trait: z.enum(TRAITS),
    range: z.enum(RANGES),
    damage: z.string().describe('Per-die damage: "d10+3".'),
    damageType: z.enum(["phy", "mag"]),
    burden: z.enum(["One-Handed", "Two-Handed"]),
    feature: itemFeature.optional(),
    desc: z.string().optional().describe("Flavor text (may be in French)."),
  }),
  z.object({
    kind: z.literal("armor"),
    name: z.string().min(1),
    tier,
    thresholds: z.object({ major: z.number().int(), severe: z.number().int() }),
    score: z.number().int(),
    feature: itemFeature.optional(),
    desc: z.string().optional(),
  }),
  z.object({
    kind: z.enum(["item", "consumable"]),
    name: z.string().min(1),
    feature: z.string().min(1).describe("Rules text, one or two sentences."),
    desc: z.string().optional(),
  }),
]);

server.registerTool(
  "create_item",
  {
    description: "Validate a weapon, armor, item or consumable against the Homebrew Kit tables and write it to 3. Mécaniques/Items.",
    inputSchema: { item: equipment, ...writeOpts },
  },
  async ({ item, dryRun, overwrite }) => {
    try {
      const e = item as Equipment;
      return save(FOLDERS.items, e.name, validateEquipment(e), () => renderEquipment(e), { dryRun, overwrite });
    } catch (err) {
      return fail(err);
    }
  },
);

// ─── Reading the vault ──────────────────────────────────────────────────────

const KIND_FOLDERS = { adversary: FOLDERS.adversaries, environment: FOLDERS.environments, item: FOLDERS.items } as const;

server.registerTool(
  "list_statblocks",
  {
    description: "List the adversaries, environments or items already in the vault (name, tier, type), to reuse or enrich them before creating new ones.",
    inputSchema: { kind: z.enum(["adversary", "environment", "item"]) },
  },
  async ({ kind }) => {
    const rows = listNotes(KIND_FOLDERS[kind]).map((p) => {
      const block = parseStatblock(readNote(p));
      return { path: p, name: (block?.name as string) ?? path.basename(p, ".md"), tier: block?.tier, type: block?.type };
    });
    return json(rows);
  },
);

server.registerTool(
  "read_statblock",
  {
    description: "Return the full note of an adversary, environment or item from the vault.",
    inputSchema: { kind: z.enum(["adversary", "environment", "item"]), name: z.string() },
  },
  async ({ kind, name }) => {
    const rel = findNote(KIND_FOLDERS[kind], name);
    return rel ? json(`${rel}\n\n${readNote(rel)}`) : json(`No ${kind} "${name}" in ${KIND_FOLDERS[kind]}.`, true);
  },
);

await server.connect(new StdioServerTransport());
