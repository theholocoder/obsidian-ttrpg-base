import { frontmatter, noteId, statblock } from "../vault.ts";
import { checkFeatureOrder, checkFeatureText, checkRange, sortFeatures, type Feature, type Issue } from "./style.ts";
import {
  ENVIRONMENT_DIFFICULTY,
  ENVIRONMENT_FEATURE_KINDS,
  ENVIRONMENT_TYPE_GUIDES,
  ENVIRONMENT_TYPES,
  type EnvironmentType,
  type Tier,
} from "./tables.ts";

export type AdversaryGroup = { group?: string; members: string[] };

export type Environment = {
  name: string;
  tier: Tier;
  type: EnvironmentType;
  desc: string;
  impulses: string[];
  difficulty: number;
  adversaries: AdversaryGroup[];
  features: Array<Feature & { flavor?: string }>;
};

export function environmentGuidelines(tier: Tier, type: EnvironmentType) {
  return {
    source: "Making Custom Adversaries v1.6 (environment section) and the Daggerheart Homebrew Kit. Difficulty range: spread of the official environments.",
    tier,
    type,
    difficulty: ENVIRONMENT_DIFFICULTY[tier],
    typeGuide: ENVIRONMENT_TYPE_GUIDES[type],
    otherTypes: Object.fromEntries(ENVIRONMENT_TYPES.filter((t) => t !== type).map((t) => [t, ENVIRONMENT_TYPE_GUIDES[t]])),
    featureKinds: ENVIRONMENT_FEATURE_KINDS,
    rules: [
      "Environments have no Stress: features cost nothing (most common) or Fear (impactful ones, e.g. bringing in adversaries, who then usually take the spotlight).",
      "List features Passives, then Actions, then Reactions. A mix of all three gives the GM a full toolset.",
      "Each feature gets GM prompts (flavor): questions to ask the players or yourself, or that tie the feature to the rest of the scene.",
      "Potential adversaries should be of the environment's tier (or be re-tiered when used).",
      "Impulses are the environment's narrative goals (e.g. 'Buy low, and sell high').",
      "Description: what the PCs see and the mood. No rules in the description.",
      "Reference an adversary or environment feature by name in quotes.",
    ],
    process: [
      "1. Tier (match the party) and Difficulty.",
      "2. Type: what role does it play in the scene?",
      "3. Impulses.",
      "4. Features (with prompts): one Passive, one Action, one Reaction is a good baseline; add more if they earn their place.",
      "5. Potential adversaries, chosen to support the features.",
      "6. Description to read when introducing it. Optionally sketch how a scene flows from feature to feature.",
    ],
  };
}

export function validateEnvironment(e: Environment): Issue[] {
  const issues: Issue[] = [];
  checkRange("difficulty", e.difficulty, ENVIRONMENT_DIFFICULTY[e.tier], "Difficulty", issues);
  if (e.impulses.length === 0) issues.push({ level: "warning", field: "impulses", message: "Impulses are missing." });
  if (e.features.length === 0) issues.push({ level: "warning", field: "features", message: "No features." });

  const kinds = new Set(e.features.map((f) => f.type));
  const missing = (["Passive", "Action", "Reaction"] as const).filter((t) => !kinds.has(t));
  if (e.features.length > 0 && missing.length) {
    issues.push({ level: "info", field: "features", message: `No ${missing.join("/")} feature; a mix of all three gives the GM more tools.` });
  }

  e.features.forEach((f, i) => {
    const field = `features[${i}] ${f.name}`;
    if (/(?:^|[.:]\s*)(?:you can )?mark (?:a|\d+) Stress\b/i.test(f.desc)) {
      issues.push({ level: "warning", field, message: "Environments have no Stress: features cost nothing or Fear." });
    }
    if (!f.flavor?.trim()) {
      issues.push({ level: "info", field, message: "Add GM prompt questions (flavor)." });
    }
    checkFeatureText(field, f.desc, issues);
  });
  checkFeatureOrder(e.features, issues);
  if (e.adversaries.length === 0 && e.type !== "Exploration") {
    issues.push({ level: "info", field: "adversaries", message: "No potential adversaries listed." });
  }
  return issues;
}

export function formatAdversaryGroups(groups: AdversaryGroup[]): string {
  return groups
    .map((g) => (g.group ? `${g.group} (${g.members.join(", ")})` : g.members.join(", ")))
    .filter(Boolean)
    .join(", ");
}

export function renderEnvironment(e: Environment): string {
  const block: Record<string, unknown> = {
    name: e.name,
    tier: e.tier,
    type: e.type,
    desc: e.desc,
    difficulty: e.difficulty,
    impulses: e.impulses.join(", "),
    ...(e.adversaries.length ? { adversaries: formatAdversaryGroups(e.adversaries) } : {}),
    features: sortFeatures(e.features).map((f) => ({
      name: f.name,
      type: f.type,
      desc: f.desc,
      ...(f.flavor?.trim() ? { flavor: f.flavor.trim() } : {}),
    })),
  };
  return (
    frontmatter({ tags: ["environment"], id: noteId(e.name), type: "environment", system: "daggerheart" }) +
    "\n" +
    statblock(block)
  );
}
