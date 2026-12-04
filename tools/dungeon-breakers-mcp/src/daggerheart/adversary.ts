import { averageDamage, formatDamage, parseDamage, splitDamageField, type DamageExpr } from "../dice.ts";
import { frontmatter, noteId, statblock } from "../vault.ts";
import {
  checkFearLoop,
  checkFeatureOrder,
  checkFeatureText,
  checkRange,
  signed,
  sortFeatures,
  type Feature,
  type Issue,
  type RangeBand,
} from "./style.ts";
import {
  ADVERSARY_TYPES,
  BENCHMARKS,
  COLOSSAL,
  COST_GUIDE,
  ENCOUNTER_GUIDE,
  FEATURE_LIBRARY,
  HP_GUIDE,
  ROLE_GUIDES,
  SCALING,
  SOFT_MOVES,
  type AdversaryType,
  type Tier,
} from "./tables.ts";

export type Adversary = {
  name: string;
  tier: Tier;
  type: AdversaryType;
  /** Horde only: number of creatures per HP, rendered as "Horde (X/HP)". */
  hordePerHp?: number;
  desc: string;
  motives: string[];
  difficulty: number;
  /** Omitted for Minions. */
  thresholds?: { major: number; severe: number };
  hp: number;
  stress: number;
  atk: number;
  weapon: string;
  range: RangeBand;
  /** "2d8+3" or flat "4" for Minions. */
  damage: string;
  damageType: "phy" | "mag";
  experiences: Array<{ name: string; bonus: number }>;
  features: Feature[];
};

export function adversaryGuidelines(tier: Tier, type: AdversaryType) {
  const b = BENCHMARKS[type][tier];
  const library = [...FEATURE_LIBRARY[type], ...FEATURE_LIBRARY.Common];
  return {
    source: "Making Custom Adversaries v1.6 (numbers derived from the official stat blocks); HP guide from the Daggerheart Homebrew Kit.",
    tier,
    type,
    role: ROLE_GUIDES[type].role,
    benchmarks: {
      difficulty: b.difficulty,
      thresholds: b.major && b.severe ? { major: b.major, severe: b.severe } : "none (Minion)",
      hp: b.hp,
      stress: b.stress,
      atk: b.atk.map(signed),
      averageDamage: b.damage,
      exampleDamage: b.dicePools,
      ...(b.minionPassive ? { minionX: b.minionPassive } : {}),
    },
    damageDice: ROLE_GUIDES[type].dice,
    diceRule: "Number of damage dice usually equals the tier.",
    notes: ROLE_GUIDES[type].notes,
    suggestedExperiences: ROLE_GUIDES[type].experiences,
    featureLibrary: library.map((f) => ({ ...f, srd: f.srd || undefined })),
    softMove: SOFT_MOVES[type],
    costs: COST_GUIDE,
    hpGuide: HP_GUIDE,
    ...(type === "Solo" ? { colossal: COLOSSAL } : {}),
    process: [
      "1. Narrative function: what is it, where is it found? Description, motives & tactics and feature names should complement each other.",
      "2. Tier: match the PCs' tier; re-tier rather than use off-tier adversaries.",
      "3. Role (type).",
      "4. Stat lines and Experiences (spend a Fear to add an Experience to an attack, reaction roll or Difficulty).",
      "5. Features: unique to the role or the adversary. Passives, then Actions, then Reactions. Few Reactions (heaviest GM load).",
    ],
    encounters: ENCOUNTER_GUIDE,
  };
}

/** Halves a damage pool for the Horde (X) feature, following "2d10+2 becomes 1d10+1". */
export function halveDamage(d: DamageExpr): DamageExpr {
  const target = averageDamage(d) / 2;
  let best: DamageExpr = { count: Math.max(1, Math.ceil(d.count / 2)), die: d.die, bonus: Math.floor(d.bonus / 2) };
  let bestGap = Math.abs(averageDamage(best) - target);
  for (const count of new Set([Math.max(1, Math.ceil(d.count / 2)), d.count])) {
    for (const die of [4, 6, 8, 10, 12]) {
      for (let bonus = 0; bonus <= Math.max(0, d.bonus); bonus++) {
        const cand = { count, die, bonus };
        const gap = Math.abs(averageDamage(cand) - target);
        if (gap < bestGap - 0.01) {
          best = cand;
          bestGap = gap;
        }
      }
    }
  }
  return best;
}

export function validateAdversary(a: Adversary): Issue[] {
  const issues: Issue[] = [];
  const b = BENCHMARKS[a.type][a.tier];
  const loose = a.type === "Social";

  checkRange("difficulty", a.difficulty, b.difficulty, "Difficulty", issues);
  checkRange("hp", a.hp, b.hp, "HP", issues);
  checkRange("stress", a.stress, b.stress, "Stress", issues);
  checkRange("atk", a.atk, b.atk, "ATK", issues);

  if (a.type === "Minion") {
    if (a.thresholds) {
      issues.push({ level: "warning", field: "thresholds", message: "Minions have no damage thresholds." });
    }
  } else if (!a.thresholds) {
    issues.push({ level: "error", field: "thresholds", message: "Thresholds are required (except for Minions)." });
  } else {
    checkRange("thresholds.major", a.thresholds.major, b.major, "Major threshold", issues);
    checkRange("thresholds.severe", a.thresholds.severe, b.severe, "Severe threshold", issues);
    if (a.thresholds.severe <= a.thresholds.major) {
      issues.push({ level: "error", field: "thresholds", message: "Severe threshold must be higher than Major." });
    }
  }

  const dmg = parseDamage(a.damage);
  if (!dmg) {
    issues.push({ level: "error", field: "damage", message: `Cannot parse damage "${a.damage}" (expected e.g. 2d8+3, or a flat number for Minions).` });
  } else {
    checkRange("damage", averageDamage(dmg), b.damage, `Average damage (${a.damage})`, issues);
    if (a.type === "Minion") {
      if (dmg.count !== 0) {
        issues.push({ level: "warning", field: "damage", message: "Minions deal flat damage instead of a rolled dice pool." });
      }
    } else if (dmg.count !== a.tier && !b.dicePools.includes(formatDamage(dmg))) {
      issues.push({ level: "warning", field: "damage", message: `The number of damage dice usually equals the tier (${a.tier}d…).` });
    }
  }

  if (a.type === "Horde") {
    if (!a.hordePerHp) {
      issues.push({ level: "error", field: "hordePerHp", message: 'Hordes need hordePerHp, rendered as "Horde (X/HP)".' });
    }
    const horde = a.features.find((f) => /^Horde\s*\(/i.test(f.name));
    if (!horde) {
      issues.push({ level: "warning", field: "features", message: 'Hordes need the "Horde (<damage>)" passive.' });
    } else if (dmg) {
      const inner = parseDamage(horde.name.replace(/^Horde\s*\(|\)\s*$/gi, ""));
      const half = averageDamage(dmg) / 2;
      if (inner && Math.abs(averageDamage(inner) - half) > Math.max(1.5, half * 0.25)) {
        issues.push({
          level: "warning",
          field: "features",
          message: `Horde damage should be about half the standard attack (≈${half}); e.g. ${formatDamage(halveDamage(dmg))}.`,
        });
      }
    }
  }

  if (a.type === "Minion") {
    const minion = a.features.find((f) => /^Minion\s*\(/i.test(f.name));
    if (!minion) {
      issues.push({ level: "warning", field: "features", message: 'Minions need the "Minion (X)" passive.' });
    } else {
      const x = Number(minion.name.match(/\((\d+)\)/)?.[1]);
      if (x && b.minionPassive) checkRange("features", x, b.minionPassive, "Minion (X)", issues);
    }
    if (!a.features.some((f) => /^Group Attack/i.test(f.name))) {
      issues.push({ level: "info", field: "features", message: 'Minions usually have "Group Attack".' });
    }
  }

  if (a.experiences.length === 0 && ROLE_GUIDES[a.type].experiences.length > 0) {
    issues.push({
      level: "info",
      field: "experiences",
      message: `No Experience. Suggestions for ${a.type}: ${ROLE_GUIDES[a.type].experiences.join(", ")}.`,
    });
  }
  if (a.motives.length === 0) {
    issues.push({ level: "warning", field: "motives", message: "Motives & Tactics are missing." });
  }
  if (a.features.length === 0) {
    issues.push({ level: "warning", field: "features", message: "No features." });
  }
  const reactions = a.features.filter((f) => f.type === "Reaction").length;
  if (reactions > 2) {
    issues.push({ level: "warning", field: "features", message: `${reactions} Reactions: these are the heaviest GM load; keep few.` });
  }
  if ((a.type === "Minion" || a.type === "Horde") && a.features.length > 3) {
    issues.push({ level: "info", field: "features", message: "Minions and Hordes tend to have the fewest features." });
  }

  checkFeatureOrder(a.features, issues);
  checkFearLoop(a.features, issues);
  a.features.forEach((f, i) => checkFeatureText(`features[${i}] ${f.name}`, f.desc, issues));

  if (loose) {
    for (const issue of issues) {
      if (issue.level === "warning" && /benchmark/.test(issue.message)) issue.level = "info";
    }
    issues.push({ level: "info", field: "type", message: "Social numbers are a loose guide; their tier follows their place in the fiction." });
  }
  return issues;
}

export function typeLabel(a: Pick<Adversary, "type" | "hordePerHp">): string {
  return a.type === "Horde" && a.hordePerHp ? `Horde (${a.hordePerHp}/HP)` : a.type;
}

export function renderAdversary(a: Adversary): string {
  const block: Record<string, unknown> = {
    name: a.name,
    tier: a.tier,
    type: typeLabel(a),
    desc: a.desc,
    motives: a.motives.join(", "),
    difficulty: a.difficulty,
    ...(a.thresholds ? { thresholds: `${a.thresholds.major}/${a.thresholds.severe}` } : {}),
    hp: a.hp,
    stress: a.stress,
    attack: a.atk,
    weapon: a.weapon,
    range: a.range,
    damage: `${a.damage} ${a.damageType}`,
    ...(a.experiences.length ? { xp: a.experiences.map((e) => `${e.name} ${signed(e.bonus)}`).join(", ") } : {}),
    features: sortFeatures(a.features).map((f) => ({ name: f.name, type: f.type, desc: f.desc })),
  };
  return (
    frontmatter({ id: noteId(a.name), type: "adversary", system: "daggerheart", tags: ["adversary"] }) +
    "\n" +
    statblock(block)
  );
}

/** Reads a BeastVault adversary block back into an Adversary. */
export function adversaryFromStatblock(block: Record<string, unknown>): Adversary {
  const str = (k: string) => (block[k] == null ? "" : String(block[k]));
  const rawType = str("type").trim();
  const typeName = rawType.split(/\s|\(/)[0].toLowerCase();
  const type = ADVERSARY_TYPES.find((t) => t.toLowerCase() === typeName);
  if (!type) throw new Error(`Unknown adversary type "${rawType}".`);
  const tier = Number(block.tier);
  if (![1, 2, 3, 4].includes(tier)) throw new Error(`Invalid tier "${str("tier")}".`);
  const [major, severe] = str("thresholds").split("/").map(Number);
  const { expr, type: dt } = splitDamageField(str("damage"));
  const xp = str("xp")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .map((s) => {
      const m = s.match(/^(.*?)\s*([+-]\d+)$/);
      return m ? { name: m[1], bonus: Number(m[2]) } : { name: s, bonus: 0 };
    });
  const features = Array.isArray(block.features)
    ? (block.features as Array<Record<string, unknown>>).map((f) => {
        const t = String(f.type ?? "").toLowerCase();
        return {
          name: String(f.name ?? ""),
          type: (t === "action" ? "Action" : t === "reaction" ? "Reaction" : "Passive") as Feature["type"],
          desc: String(f.desc ?? ""),
        };
      })
    : [];
  return {
    name: str("name"),
    tier: tier as Tier,
    type,
    hordePerHp: Number(rawType.match(/\((\d+)\/HP\)/i)?.[1]) || undefined,
    desc: str("desc"),
    motives: str("motives").split(",").map((s) => s.trim()).filter(Boolean),
    difficulty: Number(block.difficulty),
    thresholds: major && severe ? { major, severe } : undefined,
    hp: Number(block.hp),
    stress: Number(block.stress),
    atk: Number(String(block.attack ?? 0).replace(/\s/g, "")),
    weapon: str("weapon"),
    range: str("range") as RangeBand,
    damage: expr,
    damageType: dt ?? "phy",
    experiences: xp,
    features,
  };
}

export type ScaleResult = { adversary: Adversary; changes: string[]; review: string[] };

/**
 * Moves an adversary between tiers with the guide's per-role deltas. Damage becomes
 * <tier> dice of the same size with a +tier×2 modifier (the guide notes this can run high at T3).
 */
export function scaleAdversary(src: Adversary, target: Tier): ScaleResult {
  if (src.type === "Social") {
    throw new Error("The guide has no scaling table for Social adversaries: their tier follows the fiction. Rewrite the numbers by hand with adversary_guidelines.");
  }
  if (src.tier === target) throw new Error(`"${src.name}" is already Tier ${target}.`);
  const table = SCALING[src.type];
  const sum = { difficulty: 0, major: 0, severe: 0, hp: 0, stress: 0, atk: 0 };
  const step = target > src.tier ? 1 : -1;
  for (let t = src.tier; t !== target; t += step) {
    const reached = (step > 0 ? t + 1 : t) as 2 | 3 | 4;
    for (const k of Object.keys(sum) as Array<keyof typeof sum>) sum[k] += step * table[reached][k];
  }

  const a: Adversary = structuredClone(src);
  a.tier = target;
  a.difficulty += sum.difficulty;
  a.hp = Math.max(1, a.hp + sum.hp);
  a.stress = Math.max(1, a.stress + sum.stress);
  a.atk += sum.atk;
  if (a.thresholds) a.thresholds = { major: a.thresholds.major + sum.major, severe: a.thresholds.severe + sum.severe };

  const changes = [
    `Difficulty ${src.difficulty} → ${a.difficulty}`,
    ...(a.thresholds && src.thresholds
      ? [`Thresholds ${src.thresholds.major}/${src.thresholds.severe} → ${a.thresholds.major}/${a.thresholds.severe}`]
      : []),
    `HP ${src.hp} → ${a.hp}`,
    `Stress ${src.stress} → ${a.stress}`,
    `ATK ${signed(src.atk)} → ${signed(a.atk)}`,
  ];

  const b = BENCHMARKS[a.type][target];
  const dmg = parseDamage(src.damage);
  if (dmg && dmg.count === 0) {
    a.damage = String(Math.round((b.damage[0] + b.damage[1]) / 2));
  } else if (dmg) {
    // Guide: one more die per tier and a +tier×2 modifier, then check against the role's baseline.
    const scaled = { count: target, die: dmg.die, bonus: target * 2 };
    const avg = averageDamage(scaled);
    if (avg < b.damage[0] || avg > b.damage[1]) {
      const mid = (b.damage[0] + b.damage[1]) / 2;
      scaled.bonus = Math.max(0, Math.round(mid - averageDamage({ ...scaled, bonus: 0 })));
    }
    a.damage = formatDamage(scaled);
  }
  changes.push(`Damage ${src.damage} → ${a.damage}`);

  const review: string[] = [];
  const newDmg = parseDamage(a.damage);
  const diffDelta = a.difficulty - src.difficulty;
  a.features = a.features.map((f) => {
    let { name, desc } = f;
    if (/^Minion\s*\(\d+\)/i.test(name) && b.minionPassive) {
      const x = Math.round((b.minionPassive[0] + b.minionPassive[1]) / 2);
      name = name.replace(/\(\d+\)/, `(${x})`);
      desc = desc.replace(/For every \d+ damage/i, `For every ${x} damage`);
      changes.push(`${f.name} → ${name}`);
    } else if (/^Horde\s*\(/i.test(name) && newDmg) {
      const half = formatDamage(halveDamage(newDmg));
      const old = name.replace(/^Horde\s*\(|\)\s*$/gi, "");
      name = `Horde (${half})`;
      desc = desc.split(old).join(half);
      changes.push(`${f.name} → ${name}`);
    } else {
      const shifted = desc.replace(/(Roll \()(\d+)(\))/g, (_, a1, n, a3) => `${a1}${Number(n) + diffDelta}${a3}`);
      if (shifted !== desc) {
        changes.push(`${f.name}: roll Difficulties shifted by ${signed(diffDelta)}`);
        desc = shifted;
      }
      if (/\d+d\d+/.test(desc) || /\bdeals? \d+\b/.test(desc)) {
        review.push(`${f.name}: contains damage numbers; rescale them to the new tier by hand.`);
      }
    }
    return { ...f, name, desc };
  });
  if (Math.abs(target - src.tier) >= 2) {
    review.push("Moved 2+ tiers: consider adding a feature (scaling up) or removing one (scaling down).");
  }
  return { adversary: a, changes, review };
}
