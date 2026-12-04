/** Weapons, armor, items and consumables, from the Equipment & Loot section of the Daggerheart Homebrew Kit. */
import { frontmatter, noteId } from "../vault.ts";
import { checkRange, signed, type Issue, type RangeBand } from "./style.ts";
import type { Range, Tier } from "./tables.ts";

export const TRAITS = ["Agility", "Strength", "Finesse", "Instinct", "Presence", "Knowledge"] as const;
export type Trait = (typeof TRAITS)[number];

type Burden = "One-Handed" | "Two-Handed";
type Reach = "close" | "far";

/** Base damage die and per-tier bonus for primary weapons. */
export const PRIMARY_DAMAGE: Record<Reach, Record<Burden, { die: number; bonus: Record<Tier, number> }>> = {
  close: {
    "One-Handed": { die: 8, bonus: { 1: 1, 2: 3, 3: 6, 4: 9 } },
    "Two-Handed": { die: 10, bonus: { 1: 3, 2: 6, 3: 9, 4: 12 } },
  },
  far: {
    "One-Handed": { die: 6, bonus: { 1: 1, 2: 3, 3: 6, 4: 9 } },
    "Two-Handed": { die: 6, bonus: { 1: 3, 2: 6, 3: 9, 4: 12 } },
  },
};

type FeatureRef = { name: string; desc: string; effect: "positive" | "negative" | "mixed" };
const ref = (name: string, desc: string, effect: FeatureRef["effect"]): FeatureRef => ({ name, desc, effect });

export const WEAPON_FEATURES: FeatureRef[] = [
  ref("Brutal", "When you roll the maximum value on a damage die, roll an additional damage die.", "positive"),
  ref("Burning", "When you roll a 6 on a damage die, the target must mark a Stress.", "positive"),
  ref("Cumbersome", "−1 to Finesse", "negative"),
  ref("Deadly", "When you deal Severe damage, the target must mark an additional HP.", "positive"),
  ref("Dueling", "When there are no other creatures within Close range of the target, gain advantage on your attack roll against them.", "positive"),
  ref("Heavy", "−1 to Evasion", "negative"),
  ref("Massive", "−1 to Evasion; on a successful attack, roll an additional damage die and discard the lowest result.", "mixed"),
  ref("Powerful", "On a successful attack, roll an additional damage die and discard the lowest result.", "positive"),
  ref("Quick", "When you make an attack, you can mark a Stress to target another creature within range.", "positive"),
  ref("Reliable", "+1 to attack rolls", "positive"),
  ref("Reloading", "After you make an attack, roll a d6. On a result of 1, you must mark a Stress to reload this weapon before you can fire it again.", "negative"),
  ref("Scary", "On a successful attack, the target must mark a Stress.", "positive"),
];

export const SECONDARY_FEATURES: FeatureRef[] = [
  ref("Barrier", "+2 to Armor Score; −1 to Evasion", "mixed"),
  ref("Paired", "+X to primary weapon damage to targets within Melee range (X = +2/+3/+4/+5 at T1/T2/T3/T4)", "positive"),
  ref("Protective", "+X to Armor Score (X = tier)", "positive"),
];

export const ARMOR_FEATURES: FeatureRef[] = [
  ref("Flexible", "+1 to Evasion", "positive"),
  ref("Heavy", "−1 to Evasion", "negative"),
  ref("Very Heavy", "−2 to Evasion; −1 to Agility", "negative"),
  ref("Resilient", "Before you mark your last Armor Slot, roll a d6. On a result of 6, reduce the severity by one threshold without marking an Armor Slot.", "positive"),
  ref("Fortified", "When you mark an Armor Slot, you reduce the severity of an attack by two thresholds instead of one.", "positive"),
  ref("Channeling", "+1 to Spellcast Rolls", "positive"),
];

export const ARMOR_TABLE: Record<Tier, { major: Range; severe: Range; score: Range }> = {
  1: { major: [5, 8], severe: [11, 17], score: [3, 4] },
  2: { major: [7, 13], severe: [16, 28], score: [4, 5] },
  3: { major: [9, 17], severe: [23, 43], score: [5, 6] },
  4: { major: [11, 18], severe: [32, 48], score: [6, 8] },
};

export type ItemFeature = { name: string; desc: string };

export type Weapon = {
  kind: "weapon";
  name: string;
  tier: Tier;
  category: "Primary" | "Secondary";
  trait: Trait;
  range: RangeBand;
  /** Per-die damage as on a weapon: "d10+3" (the number of dice is the PC's Proficiency). */
  damage: string;
  damageType: "phy" | "mag";
  burden: Burden;
  feature?: ItemFeature;
  desc?: string;
};

export type Armor = {
  kind: "armor";
  name: string;
  tier: Tier;
  thresholds: { major: number; severe: number };
  score: number;
  feature?: ItemFeature;
  desc?: string;
};

export type Loot = {
  kind: "item" | "consumable";
  name: string;
  feature: string;
  desc?: string;
};

export type Equipment = Weapon | Armor | Loot;

export function itemGuidelines(kind: Equipment["kind"], tier?: Tier) {
  const common = {
    source: "Daggerheart Homebrew Kit v1.0 — Equipment & Loot.",
    principles: [
      "Daggerheart isn't loot-driven: design items to illustrate, magnify and challenge the PCs' motivations.",
      "Streamline: one feature of one or two sentences. Avoid multiple features or paragraph-long features.",
      "Start from an existing feature of similar power and see how it affected the item's numbers.",
    ],
  };
  if (kind === "weapon") {
    return {
      ...common,
      primaryDamage: Object.fromEntries(
        (["close", "far"] as const).map((reach) => [
          reach === "close" ? "Melee / Very Close / Close" : "Far / Very Far",
          Object.fromEntries(
            (["One-Handed", "Two-Handed"] as const).map((burden) => {
              const row = PRIMARY_DAMAGE[reach][burden];
              const tiers = tier ? [tier] : ([1, 2, 3, 4] as Tier[]);
              return [burden, tiers.map((t) => `T${t}: d${row.die}${signed(row.bonus[t])}`).join(", ")];
            }),
          ),
        ]),
      ),
      rules: [
        "Positive features are paid for by a lower die and/or bonus (broadsword: Reliable, so d10+1 → d8). Negative features earn a bigger die/bonus (warhammer: Heavy, so d10 → d12).",
        "Range also trades against damage (halberd: Very Close reach offsets its Cumbersome penalty).",
        "No high damage bonus for the tier together with a positive feature, unless it should clearly outclass its tier.",
        "The more damage for its tier, the more it should be Two-Handed.",
        "Ranged weapons use smaller dice than melee ones of the same tier.",
        "Trait: the most logical one. Physical weapons mostly Strength/Agility/Finesse; magic ones Instinct/Presence/Knowledge.",
        "Secondary weapons: One-Handed, lower damage bonuses; two-weapon fighting is a feature like Paired, not a second attack.",
        "Avoid a strictly better weapon among options sharing trait, range and burden.",
      ],
      primaryFeatures: WEAPON_FEATURES,
      secondaryFeatures: SECONDARY_FEATURES,
    };
  }
  if (kind === "armor") {
    return {
      ...common,
      table: tier ? { [tier]: ARMOR_TABLE[tier] } : ARMOR_TABLE,
      rules: [
        "More Armor Slots and/or higher thresholds for the tier usually come with a negative feature (Heavy, Very Heavy).",
        "Both more Armor Slots and higher thresholds: almost never a beneficial feature.",
        "Low Armor Score and low thresholds for the tier: more likely a positive feature (Flexible).",
        "Beware features that scale with resources (e.g. Evasion = Hope could add +6 and break adversary attack bonuses).",
      ],
      features: ARMOR_FEATURES,
    };
  }
  return {
    ...common,
    rules:
      kind === "item"
        ? [
            "Items are kept and used repeatedly: improved gear, clothing, accessories, magical tools, minor artifacts.",
            "Items can modify existing weapons or armor (gems, valorstones) so PCs keep equipment they're attached to.",
            "Recipes are good item rewards: they let PCs craft consumables for gold and a downtime action.",
            "Loot is usually presented in rollable tables.",
          ]
        : [
            "Consumables are expendable; a character can hold at most 5 copies of a given consumable.",
            "Useful enough to keep on hand, not so powerful that players hoard them.",
            "Good reward for small accomplishments and short scenes; don't build encounters expecting PCs to use them.",
            "Easy start: a limited-use version of an existing feature (fly until your next roll with Fear; a rarer one until your next rest).",
            "Special ammunition, enchanted rations, single-use runestones…",
          ],
  };
}

function checkItemFeature(field: string, text: string | undefined, issues: Issue[]): void {
  if (!text) return;
  const sentences = text.split(/(?<=[.!?])\s+/).filter((s) => s.trim()).length;
  if (sentences > 2) {
    issues.push({ level: "warning", field, message: `Feature has ${sentences} sentences: streamline to one or two.` });
  }
}

function knownFeature(list: FeatureRef[], name: string | undefined): FeatureRef | undefined {
  if (!name) return undefined;
  return list.find((f) => f.name.toLowerCase() === name.trim().toLowerCase());
}

export function parseWeaponDamage(expr: string): { die: number; bonus: number } | null {
  const m = expr.trim().match(/^(?:1)?d(\d+)\s*(?:([+-])\s*(\d+))?$/i);
  if (!m) return null;
  return { die: Number(m[1]), bonus: m[2] ? Number(`${m[2]}${m[3]}`) : 0 };
}

export function validateEquipment(e: Equipment): Issue[] {
  const issues: Issue[] = [];
  if (e.kind === "weapon") {
    const dmg = parseWeaponDamage(e.damage);
    if (!dmg) {
      issues.push({ level: "error", field: "damage", message: `Cannot parse "${e.damage}" (expected e.g. d10+3).` });
    }
    const feat = knownFeature(e.category === "Primary" ? WEAPON_FEATURES : SECONDARY_FEATURES, e.feature?.name);
    if (e.category === "Secondary" && e.burden !== "One-Handed") {
      issues.push({ level: "warning", field: "burden", message: "Secondary weapons should be One-Handed." });
    }
    if (dmg && e.category === "Primary") {
      const reach: Reach = e.range === "Far" || e.range === "Very Far" ? "far" : "close";
      const base = PRIMARY_DAMAGE[reach][e.burden];
      const expected = (base.die + 1) / 2 + base.bonus[e.tier];
      const actual = (dmg.die + 1) / 2 + dmg.bonus;
      const baseline = `d${base.die}${signed(base.bonus[e.tier])}`;
      const effect = feat?.effect ?? (e.feature ? "unknown" : "none");
      if (actual > expected && (effect === "positive" || effect === "unknown")) {
        issues.push({
          level: "warning",
          field: "damage",
          message: `Above the T${e.tier} baseline (${baseline}) while having a${effect === "unknown" ? " custom" : " positive"} feature: lower the die or bonus unless it should outclass its tier.`,
        });
      } else if (actual > expected + 1 && effect === "none") {
        issues.push({ level: "warning", field: "damage", message: `Above the T${e.tier} baseline (${baseline}) with no drawback feature.` });
      } else if (actual < expected && effect === "negative") {
        issues.push({ level: "info", field: "damage", message: `Below the baseline (${baseline}) despite a negative feature: it can earn a bigger die or bonus.` });
      } else if (Math.abs(actual - expected) > 3) {
        issues.push({ level: "info", field: "damage", message: `Far from the T${e.tier} baseline (${baseline}).` });
      }
    }
    if (dmg && e.category === "Secondary" && dmg.bonus > PRIMARY_DAMAGE.close["One-Handed"].bonus[e.tier]) {
      issues.push({ level: "warning", field: "damage", message: "Secondary weapons tend to have lower damage bonuses than primaries." });
    }
    const physicalTraits: Trait[] = ["Strength", "Agility", "Finesse"];
    if (e.damageType === "phy" && !physicalTraits.includes(e.trait)) {
      issues.push({ level: "info", field: "trait", message: "Physical weapons mostly use Strength, Agility or Finesse." });
    } else if (e.damageType === "mag" && physicalTraits.includes(e.trait)) {
      issues.push({ level: "info", field: "trait", message: "Magic weapons mostly use Instinct, Presence or Knowledge." });
    }
    checkItemFeature("feature", e.feature?.desc, issues);
  } else if (e.kind === "armor") {
    const row = ARMOR_TABLE[e.tier];
    checkRange("thresholds.major", e.thresholds.major, row.major, "Major threshold", issues);
    checkRange("thresholds.severe", e.thresholds.severe, row.severe, "Severe threshold", issues);
    checkRange("score", e.score, row.score, "Armor Score", issues);
    const feat = knownFeature(ARMOR_FEATURES, e.feature?.name);
    const high = (v: number, r: Range) => v > (r[0] + r[1]) / 2;
    const highThresholds = high(e.thresholds.major, row.major) && high(e.thresholds.severe, row.severe);
    const highScore = e.score >= row.score[1];
    const positive = feat?.effect === "positive" || (e.feature && !feat);
    if (highThresholds && highScore && positive) {
      issues.push({ level: "warning", field: "feature", message: "High Armor Score and high thresholds should almost never come with a beneficial feature." });
    } else if ((highThresholds || highScore) && !e.feature) {
      issues.push({ level: "info", field: "feature", message: "Above-average armor usually carries a negative feature (Heavy, Very Heavy)." });
    }
    checkItemFeature("feature", e.feature?.desc, issues);
  } else {
    checkItemFeature("feature", e.feature, issues);
  }
  return issues;
}

export function renderEquipment(e: Equipment): string {
  const tags = ["item", e.kind];
  const fm: Record<string, unknown> = { id: noteId(e.name), type: "item", system: "daggerheart", tags, kind: e.kind };
  const lines: string[] = [];
  if (e.kind === "weapon") {
    Object.assign(fm, {
      tier: e.tier,
      category: e.category,
      trait: e.trait,
      range: e.range,
      damage: `${e.damage} ${e.damageType}`,
      burden: e.burden,
      ...(e.feature ? { feature: e.feature.name } : {}),
    });
    lines.push(`*Tier ${e.tier} ${e.category} Weapon*`, "");
    lines.push("| Trait | Range | Damage | Burden |", "| --- | --- | --- | --- |");
    lines.push(`| ${e.trait} | ${e.range} | ${e.damage} ${e.damageType} | ${e.burden} |`);
  } else if (e.kind === "armor") {
    Object.assign(fm, {
      tier: e.tier,
      thresholds: `${e.thresholds.major}/${e.thresholds.severe}`,
      score: e.score,
      ...(e.feature ? { feature: e.feature.name } : {}),
    });
    lines.push(`*Tier ${e.tier} Armor*`, "");
    lines.push("| Base Thresholds | Base Score |", "| --- | --- |");
    lines.push(`| ${e.thresholds.major}/${e.thresholds.severe} | ${e.score} |`);
  } else {
    lines.push(`*${e.kind === "item" ? "Item" : "Consumable"}*`);
  }
  if (e.kind === "weapon" || e.kind === "armor") {
    if (e.feature) lines.push("", `**${e.feature.name}:** ${e.feature.desc}`);
  } else {
    lines.push("", e.feature);
  }
  if (e.desc?.trim()) lines.push("", `> ${e.desc.trim().replace(/\n/g, "\n> ")}`);
  return `${frontmatter(fm)}\n# ${e.name}\n\n${lines.join("\n")}\n`;
}
