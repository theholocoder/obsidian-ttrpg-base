/** Shared stat block checks, from the style guide in "Making Custom Adversaries" and the Homebrew Kit. */

export type Issue = { level: "error" | "warning" | "info"; field: string; message: string };
export const FEATURE_TYPES = ["Passive", "Action", "Reaction"] as const;
export type FeatureType = (typeof FEATURE_TYPES)[number];
export type Feature = { name: string; type: FeatureType; desc: string; flavor?: string };

export const RANGES = ["Melee", "Very Close", "Close", "Far", "Very Far"] as const;
export type RangeBand = (typeof RANGES)[number];

const FEATURE_ORDER: Record<FeatureType, number> = { Passive: 0, Action: 1, Reaction: 2 };

export function checkFeatureOrder(features: Feature[], issues: Issue[]): void {
  for (let i = 1; i < features.length; i++) {
    if (FEATURE_ORDER[features[i].type] < FEATURE_ORDER[features[i - 1].type]) {
      issues.push({
        level: "info",
        field: "features",
        message: "Features were reordered: Passives first, then Actions, then Reactions.",
      });
      return;
    }
  }
}

/** Puts features in Passive, Action, Reaction order, keeping the author's order within each type. */
export function sortFeatures<T extends Feature>(features: T[]): T[] {
  return [...features].sort((a, b) => FEATURE_ORDER[a.type] - FEATURE_ORDER[b.type]);
}

const LOWERCASE_TERMS: Array<[RegExp, string]> = [
  [/\b(?:a|an|one|two|\d+) stress\b/, "Stress"],
  [/\b(?:a|\d+) fear\b|\bspend (?:a|\d+) fear\b/, "Fear"],
  [/\b(?:a|\d+) hope\b|\blose (?:a|\d+) hope\b/, "Hope"],
  [/\bwithin (?:melee|very close|close|far|very far) range\b/, "ranges (Melee, Very Close, Close, Far, Very Far)"],
  [/\b(?:is|are|becomes?|while|be|and) (?:hidden|vulnerable|restrained)\b/, "conditions (Hidden, Vulnerable, Restrained)"],
  [/\barmor slots?\b/, "Armor Slot"],
  [/\bevasion\b/, "Evasion"],
  [/\b(?:minor|major|severe) (?:damage|threshold)\b/, "damage thresholds (Minor, Major, Severe)"],
  [/\b(?:agility|strength|finesse|instinct|presence|knowledge) (?:reaction )?roll\b/, "trait rolls (Agility Reaction Roll)"],
  [/\breaction roll \(/, "Reaction Roll"],
];

const DICE_RE = /(\*\*)?\b(\d+d\d+(?:\s*[+-]\s*\d+)?)\b(\*\*)?/g;

export function checkFeatureText(field: string, text: string, issues: Issue[]): void {
  for (const [re, term] of LOWERCASE_TERMS) {
    if (re.test(text)) {
      issues.push({ level: "warning", field, message: `Capitalize game terms: ${term}.` });
    }
  }
  for (const m of text.matchAll(DICE_RE)) {
    if (!m[1] || !m[3]) {
      issues.push({ level: "warning", field, message: `Bold damage dice in features: **${m[2]}**.` });
      break;
    }
  }
  if (/\b\d+(?:d\d+)?(?:\s*[+-]\s*\d+)?\**\s+(?:phy|mag)\b/.test(text)) {
    issues.push({ level: "warning", field, message: 'Write "physical"/"magic" damage in feature text, not phy/mag.' });
  }
  if (/\bmagical damage\b/i.test(text)) {
    issues.push({ level: "warning", field, message: 'Write "magic damage", not "magical damage".' });
  }
  if (/\bhit points?\b/i.test(text)) {
    issues.push({ level: "warning", field, message: 'Write "HP", never "Hit Points".' });
  }
  if (/\b(?:two|three|four|five|six|seven|eight|nine|ten) (?:targets?|creatures?|PCs?|allies|adversaries|HP|Stress|Hope|Fear|times|damage)\b/i.test(text)) {
    issues.push({ level: "warning", field, message: "Use digits for numbers (2 targets, not two targets)." });
  }
  if (/\bReaction Roll\b(?! \()/.test(text) && !/Reaction Roll \(\d+\)/.test(text) && !/Difficulty (?:equal|of)/.test(text)) {
    issues.push({ level: "info", field, message: "Reaction Rolls usually state their Difficulty: Agility Reaction Roll (14)." });
  }
  const sentences = text.split(/(?<=[.!?])\s+/).filter((s) => s.trim()).length;
  if (sentences > 5) {
    issues.push({
      level: "info",
      field,
      message: `Long feature (${sentences} sentences). Streamline to limit GM cognitive load.`,
    });
  }
}

export function checkFearLoop(features: Feature[], issues: Issue[]): void {
  for (const [i, ft] of features.entries()) {
    if (/\bspend (?:a|\d+) Fear\b/i.test(ft.desc) && /\b(?:you )?gain (?:a|\d+) Fear\b/i.test(ft.desc)) {
      issues.push({
        level: "warning",
        field: `features[${i}]`,
        message: "A feature that costs Fear shouldn't generate Fear (positive feedback loop).",
      });
    }
  }
  const names = features.map((f) => f.name.toLowerCase());
  if (names.some((n) => n.startsWith("momentum")) && names.some((n) => n.startsWith("terrifying"))) {
    issues.push({
      level: "warning",
      field: "features",
      message: "Don't give both Momentum and Terrifying: that generates 2 Fear per successful attack.",
    });
  }
}

export function checkRange(field: string, value: number, range: readonly [number, number] | null, label: string, issues: Issue[]): void {
  if (!range) return;
  const [min, max] = range;
  if (value < min || value > max) {
    const span = min === max ? `${min}` : `${min} to ${max}`;
    issues.push({
      level: "warning",
      field,
      message: `${label} ${value} is ${value < min ? "below" : "above"} the benchmark (${span}).`,
    });
  }
}

export function signed(n: number): string {
  return n >= 0 ? `+${n}` : String(n);
}
