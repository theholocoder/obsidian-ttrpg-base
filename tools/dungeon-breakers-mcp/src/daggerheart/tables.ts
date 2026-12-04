/**
 * Benchmark tables from RightKnighttoFight's "Making Custom Adversaries" v1.6
 * (z_Documentation/Making-Custom-Adversaries-v1.6.pdf), whose numbers are derived
 * from the official Daggerheart stat blocks. Do not edit without re-checking the PDF.
 */

export type Range = readonly [min: number, max: number];
export type Tier = 1 | 2 | 3 | 4;

export const ADVERSARY_TYPES = [
  "Bruiser",
  "Horde",
  "Leader",
  "Minion",
  "Ranged",
  "Skulk",
  "Social",
  "Solo",
  "Standard",
  "Support",
] as const;
export type AdversaryType = (typeof ADVERSARY_TYPES)[number];

export type Benchmark = {
  difficulty: Range;
  major: Range | null;
  severe: Range | null;
  hp: Range;
  stress: Range;
  atk: Range;
  /** Average of the standard attack's damage. For Minions: flat damage. */
  damage: Range;
  dicePools: readonly string[];
  /** Minions only: the X in "Minion (X)". */
  minionPassive?: Range;
};

type Row = [
  difficulty: Range,
  major: Range | null,
  severe: Range | null,
  hp: Range,
  stress: Range,
  atk: Range,
  damage: Range,
  pools: string[],
];

const row = ([difficulty, major, severe, hp, stress, atk, damage, dicePools]: Row): Benchmark => ({
  difficulty,
  major,
  severe,
  hp,
  stress,
  atk,
  damage,
  dicePools,
});

export const BENCHMARKS: Record<AdversaryType, Record<Tier, Benchmark>> = {
  Bruiser: {
    1: row([[12, 14], [7, 9], [13, 15], [5, 7], [3, 4], [0, 2], [8, 11], ["1d12+2", "1d10+4", "1d8+6"]]),
    2: row([[14, 16], [12, 14], [23, 26], [5, 7], [4, 6], [2, 4], [12, 16], ["2d12+3", "2d10+2", "2d8+6"]]),
    3: row([[16, 18], [19, 22], [35, 40], [6, 8], [4, 6], [3, 5], [18, 22], ["3d12+1", "3d10+4", "3d8+8"]]),
    4: row([[18, 20], [30, 37], [63, 70], [7, 9], [4, 6], [5, 8], [30, 45], ["4d12+15", "4d10+10", "4d8+12"]]),
  },
  Horde: {
    1: row([[10, 12], [5, 10], [8, 12], [4, 6], [2, 3], [-2, 0], [5, 8], ["1d10+2", "1d8+3", "1d6+4"]]),
    2: row([[12, 14], [10, 15], [16, 20], [5, 6], [2, 3], [-1, 1], [9, 13], ["2d10+2", "2d8+6", "2d6+3"]]),
    3: row([[14, 16], [15, 25], [26, 32], [6, 7], [3, 4], [0, 2], [14, 19], ["3d10+2", "3d8+4", "3d6+6"]]),
    4: row([[16, 18], [20, 30], [35, 45], [7, 8], [4, 5], [1, 3], [20, 30], ["4d10+4", "4d8+8", "4d6+10"]]),
  },
  Leader: {
    1: row([[12, 14], [7, 9], [13, 15], [5, 7], [3, 4], [2, 4], [6, 9], ["1d12+1", "1d10+3", "1d8+5"]]),
    2: row([[14, 16], [12, 14], [23, 26], [5, 7], [4, 5], [3, 5], [12, 15], ["2d12+1", "2d10+3", "2d8+6"]]),
    3: row([[17, 19], [19, 22], [35, 40], [6, 8], [5, 6], [5, 7], [15, 18], ["3d10+1", "3d8+8"]]),
    4: row([[19, 21], [30, 37], [63, 70], [7, 9], [6, 8], [8, 10], [25, 35], ["4d12+6", "4d10+8", "4d8+10"]]),
  },
  Minion: {
    1: { ...row([[10, 12], null, null, [1, 1], [1, 1], [-2, 0], [1, 3], ["1", "2", "3"]]), minionPassive: [3, 5] },
    2: { ...row([[12, 14], null, null, [1, 1], [1, 1], [-1, 1], [2, 4], ["2", "3", "4"]]), minionPassive: [5, 7] },
    3: { ...row([[14, 16], null, null, [1, 1], [1, 2], [0, 2], [5, 8], ["5", "6", "8"]]), minionPassive: [7, 9] },
    4: { ...row([[16, 18], null, null, [1, 1], [1, 2], [1, 3], [10, 12], ["10", "11", "12"]]), minionPassive: [9, 12] },
  },
  Ranged: {
    1: row([[10, 12], [3, 5], [6, 9], [3, 4], [2, 3], [1, 2], [6, 9], ["1d12+1", "1d10+3", "1d8+5"]]),
    2: row([[13, 15], [5, 8], [13, 18], [3, 5], [2, 3], [2, 5], [12, 16], ["2d12+1", "2d10+3", "2d8+6"]]),
    3: row([[15, 17], [12, 15], [25, 30], [4, 6], [3, 4], [3, 4], [15, 18], ["3d10+1", "3d8+8"]]),
    4: row([[17, 19], [18, 25], [30, 40], [4, 6], [4, 5], [4, 6], [25, 35], ["4d12+6", "4d10+8", "4d8+10"]]),
  },
  Skulk: {
    1: row([[10, 12], [5, 7], [8, 12], [3, 4], [2, 3], [1, 2], [5, 8], ["1d8+3", "1d6+2", "1d4+4"]]),
    2: row([[12, 14], [7, 9], [16, 20], [3, 5], [3, 4], [2, 5], [9, 13], ["2d8+3", "2d6+3", "2d4+6"]]),
    3: row([[14, 16], [15, 20], [27, 32], [4, 6], [4, 5], [3, 7], [14, 18], ["3d8+4", "3d6+5", "3d4+10"]]),
    4: row([[16, 18], [20, 30], [35, 45], [4, 6], [4, 6], [4, 8], [20, 35], ["4d12+10", "4d10+4", "4d6+10"]]),
  },
  Social: {
    1: row([[10, 12], [3, 5], [6, 9], [3, 3], [2, 3], [-4, -1], [2, 4], ["1d6+1", "1d4+1"]]),
    2: row([[13, 15], [5, 8], [13, 18], [3, 3], [2, 3], [-3, 0], [5, 12], ["2d6+2", "1d4+3"]]),
    3: row([[15, 17], [15, 20], [27, 32], [4, 4], [2, 3], [-2, 2], [12, 17], ["3d6+3", "3d4+6"]]),
    4: row([[17, 19], [25, 35], [35, 50], [4, 4], [2, 3], [2, 6], [17, 28], ["4d8+5", "4d6+4", "4d4+8"]]),
  },
  Solo: {
    1: row([[12, 14], [7, 9], [13, 15], [8, 10], [3, 4], [3, 3], [8, 11], ["1d20", "1d12+2", "1d10+4"]]),
    2: row([[14, 16], [12, 14], [23, 26], [8, 10], [4, 5], [3, 4], [15, 20], ["2d20+3", "2d10+2", "2d8+6"]]),
    3: row([[17, 19], [19, 22], [35, 40], [10, 12], [5, 6], [4, 7], [20, 30], ["3d20", "3d12+6", "3d10+8"]]),
    4: row([[19, 21], [30, 37], [63, 70], [10, 12], [6, 8], [7, 10], [30, 45], ["4d12+15", "4d10+10", "4d8+12"]]),
  },
  Standard: {
    1: row([[11, 13], [5, 8], [8, 12], [4, 5], [3, 4], [0, 2], [4, 6], ["1d8+1", "1d6+2", "1d4+4"]]),
    2: row([[13, 15], [8, 12], [16, 20], [5, 6], [3, 4], [1, 3], [8, 12], ["2d8+2", "2d6+3", "2d4+4"]]),
    3: row([[15, 17], [15, 20], [27, 32], [5, 6], [4, 5], [2, 4], [12, 17], ["3d8+2", "3d6+3", "2d12+2"]]),
    4: row([[17, 19], [25, 35], [35, 50], [5, 6], [4, 5], [3, 5], [17, 28], ["4d10+2", "4d8+4", "4d6+10"]]),
  },
  Support: {
    1: row([[12, 14], [5, 8], [9, 12], [3, 4], [4, 5], [0, 2], [3, 5], ["1d8", "1d6+2", "1d4+4"]]),
    2: row([[14, 16], [8, 12], [16, 20], [3, 5], [4, 6], [1, 3], [5, 12], ["2d8+1", "2d6+2", "2d4+3"]]),
    3: row([[16, 18], [15, 20], [28, 35], [4, 6], [5, 6], [2, 4], [13, 16], ["3d8", "3d6+3", "2d12+1"]]),
    4: row([[18, 20], [20, 30], [35, 45], [4, 6], [5, 6], [3, 5], [18, 25], ["3d10+3", "4d8+4", "4d6+8"]]),
  },
};

/** Colossal enemies: shared thresholds, per-segment stats. */
export const COLOSSAL = {
  framework: {
    1: { major: [8, 13], severe: [18, 22], stress: [5, 6], atk: [1, 3] },
    2: { major: [15, 20], severe: [24, 32], stress: [5, 6], atk: [2, 4] },
    3: { major: [25, 35], severe: [44, 54], stress: [6, 7], atk: [2, 4] },
    4: { major: [30, 40], severe: [60, 70], stress: [6, 8], atk: [3, 5] },
  },
  averageSegment: {
    1: { difficulty: [13, 14], hp: [3, 4], damage: [6, 9], dicePools: ["1d6+3", "1d10+1"] },
    2: { difficulty: [14, 15], hp: [3, 4], damage: [12, 16], dicePools: ["2d8+6", "2d10+4"] },
    3: { difficulty: [15, 16], hp: [4, 5], damage: [16, 20], dicePools: ["3d6+10", "3d8+6"] },
    4: { difficulty: [16, 17], hp: [4, 5], damage: [25, 30], dicePools: ["4d10+6", "4d8+12"] },
  },
  strongSegment: {
    1: { difficulty: [14, 16], hp: [5, 6], damage: [9, 12], dicePools: ["1d8+6", "1d12+4"] },
    2: { difficulty: [15, 17], hp: [5, 7], damage: [16, 20], dicePools: ["2d10+8", "2d12+6"] },
    3: { difficulty: [16, 18], hp: [6, 7], damage: [20, 30], dicePools: ["3d12+12", "3d10+6"] },
    4: { difficulty: [17, 19], hp: [6, 8], damage: [30, 45], dicePools: ["3d20+8", "4d12+12"] },
  },
  notes: [
    "Multiple body parts (segments) share the same thresholds.",
    "Thresholds are higher than Solos, but damage is usually comparable to Solos or Leaders until T3.",
    "Average segments (legs, tails) have lower Difficulty and HP, but damage might be higher.",
    "Avoid 3 HP segments unless they are invulnerable to damage from destroying other segments.",
  ],
} as const;

/** Per-step stat increases when moving an adversary up one tier (subtract to go down). */
type Delta = { difficulty: number; major: number; severe: number; hp: number; stress: number; atk: number };
const d = (difficulty: number, major: number, severe: number, hp: number, stress: number, atk: number): Delta => ({
  difficulty,
  major,
  severe,
  hp,
  stress,
  atk,
});

/** Key = tier being reached (2, 3 or 4). Social adversaries are not scaled by the guide. */
export const SCALING: Record<Exclude<AdversaryType, "Social">, Record<2 | 3 | 4, Delta>> = {
  Bruiser: { 2: d(2, 5, 10, 1, 2, 2), 3: d(2, 7, 15, 1, 0, 2), 4: d(2, 12, 25, 1, 0, 2) },
  Horde: { 2: d(2, 5, 8, 2, 0, 0), 3: d(2, 5, 12, 0, 1, 1), 4: d(2, 10, 15, 2, 0, 0) },
  Leader: { 2: d(2, 6, 10, 0, 0, 1), 3: d(2, 6, 15, 1, 0, 2), 4: d(2, 12, 25, 1, 1, 3) },
  Minion: { 2: d(2, 0, 0, 0, 0, 1), 3: d(2, 0, 0, 0, 1, 1), 4: d(2, 0, 0, 0, 0, 1) },
  Ranged: { 2: d(2, 3, 6, 1, 0, 1), 3: d(2, 7, 14, 1, 1, 2), 4: d(2, 5, 10, 1, 1, 1) },
  Skulk: { 2: d(2, 3, 8, 1, 1, 1), 3: d(2, 8, 12, 1, 1, 1), 4: d(2, 8, 10, 1, 1, 1) },
  Solo: { 2: d(2, 5, 10, 0, 1, 2), 3: d(2, 7, 15, 2, 1, 2), 4: d(2, 12, 25, 0, 1, 3) },
  Standard: { 2: d(2, 3, 8, 0, 0, 1), 3: d(2, 7, 15, 1, 1, 1), 4: d(2, 10, 15, 0, 1, 1) },
  Support: { 2: d(2, 3, 8, 1, 1, 1), 3: d(2, 7, 12, 0, 0, 1), 4: d(2, 8, 10, 1, 1, 1) },
};

export type RoleGuide = {
  role: string;
  dice: string;
  notes: string[];
  experiences: string[];
};

export const ROLE_GUIDES: Record<AdversaryType, RoleGuide> = {
  Bruiser: {
    role: "Throws people around and makes big hits.",
    dice: "d10-d12 (d8 with higher modifiers for consistency, d12 with lower modifiers for heavier hits).",
    notes: [
      "Attacks usually hit Major, and Severe when rolling well.",
      "Features include attacks that hit multiple enemies and move PCs around the battlefield.",
      "Common features: Ramp Up, Momentum.",
    ],
    experiences: ["Crusher", "Charger", "Intimidation", "Throw"],
  },
  Horde: {
    role: "A large group of individually weak creatures acting as one.",
    dice: "d6-d10. The Horde (X) damage should halve the average (e.g. 2d10+2 becomes 1d10+1).",
    notes: [
      "Attacks usually hit Major, and Severe when rolling very well against a non-guardian, until half HP.",
      "Type is written 'Horde (X/HP)': X creatures per HP.",
      "Requires the 'Horde (<damage>)' passive.",
    ],
    experiences: [],
  },
  Leader: {
    role: "Commands others to attack the PCs.",
    dice: "d8-d10, slightly lower damage than a Bruiser.",
    notes: ["Common features: Momentum, Fear abilities that spotlight 1d4 allies at half damage."],
    experiences: ["For the Realm!", "Backstabber", "Commander", "Leadership"],
  },
  Minion: {
    role: "Individually weak creatures that make up a crowd; defeated by any damage.",
    dice: "Flat damage, no dice.",
    notes: [
      "Attacks increase by tier.",
      "Requires 'Minion (X)' passive and usually 'Group Attack' action.",
      "No damage thresholds.",
    ],
    experiences: [],
  },
  Ranged: {
    role: "Attacks from far away and keeps pressure on the party.",
    dice: "d8-d10 usually, slightly lower average damage than a Bruiser.",
    notes: ["Spend Fear to attack multiple targets, mark Stress to increase damage of attacks."],
    experiences: ["Hunter", "Survival", "Tracker", "Trapper"],
  },
  Skulk: {
    role: "Harries the party as a skirmisher in close quarters.",
    dice: "d6-d8. Attacks do Minor to Major damage, but features usually do more.",
    notes: ["Features that disorient PCs (ambush) or impart status effects are common."],
    experiences: ["Camouflage", "Stealth", "Rabblerouser", "Intrusion"],
  },
  Social: {
    role: "Bespoke adversary for interpersonal pressure.",
    dice: "d4-d6.",
    notes: [
      "Numbers are a loose guide; deviation is expected.",
      "Tier follows the adversary's place in the fiction, not the party (merchant T1, merchant baron T2, royal exchequer T3, billionaire mogul T4).",
      "Consider two stat blocks (social phase and combat phase) with a phase change.",
      "Typically has more features than average.",
    ],
    experiences: [],
  },
  Solo: {
    role: "Has a lot of complicated moves that build on each other.",
    dice: "d10-d12; some use 2d6 in place of a d12, or a d20.",
    notes: [
      "Common features: Relentless, Momentum, Reactions and Countdowns.",
      "Solos that use phases should have lower HP and thresholds.",
      "Solos aren't D&D legendary creatures: they are a tough fight on their own. Usually accompanied by Standards or Minions.",
    ],
    experiences: ["Never Enough!", "I See You", "Vengeful"],
  },
  Standard: {
    role: "Has simple abilities and makes up the core of your forces.",
    dice: "d6-d8. Attacks usually hit Major thresholds on spellcasters.",
    notes: ["Most features harry or distract a PC, or augment the Standard's ATK or damage."],
    experiences: [],
  },
  Support: {
    role: "Causes debuffs and aids allies.",
    dice: "d6-d8. Attacks do Minor to Major damage, but features can do more.",
    notes: [
      "Stress varies but is usually higher.",
      "Features that make PCs mark Stress or lose Hope are common, as are features that change the environment or help other units.",
    ],
    experiences: ["Magical Knowledge", "Lore"],
  },
};

export type FeatureTemplate = { name: string; type: "Passive" | "Action" | "Reaction"; desc: string; srd: boolean };
const f = (name: string, type: FeatureTemplate["type"], desc: string, srd = false): FeatureTemplate => ({
  name,
  type,
  desc,
  srd,
});

/** Feature library from the guide. `srd: true` marks features taken from the official SRD. */
export const FEATURE_LIBRARY: Record<AdversaryType | "Common" | "Undead" | "Flying", FeatureTemplate[]> = {
  Bruiser: [
    f("Momentum", "Reaction", "When the <Adversary> makes a successful attack against a PC, you gain a Fear.", true),
    f("Ramp Up", "Passive", "You must spend a Fear to spotlight the <Adversary>. While spotlighted, they can make their standard attack against all targets within range.", true),
    f("Slow", "Passive", "When you spotlight the <Adversary> and they don't have a token on their stat block, they can't act yet. Place a token on their stat block and describe what they're preparing to do. When you spotlight the <Adversary> and they have a token on their stat block, clear the token and they can act.", true),
    f("Terrifying", "Passive", "When the <Adversary> makes a successful attack, all PCs within Far range lose a Hope and you gain a Fear.", true),
  ],
  Horde: [
    f("Horde (<damage>)", "Passive", "When the <Adversaries> have marked half or more of their HP, their standard attack deals <damage> physical damage instead.", true),
  ],
  Leader: [
    f("Terrifying", "Passive", "When the <Adversary> makes a successful attack, all PCs within Far range lose a Hope and you gain a Fear.", true),
    f("Relentless (X)", "Passive", "The <Adversary> can be spotlighted up to X times per GM turn. Spend Fear as usual to spotlight them.", true),
    f("Activate Allies", "Action", "Spend X Fear to spotlight 1d4 allies. Attacks they make while spotlighted in this way deal half damage.", true),
    f("Direct Damage", "Action", "If the target or the <Adversary> has a condition, damage dealt by the <Adversary> is direct damage."),
    f("Call Reinforcements", "Action", "Once per scene, mark a Stress to summon a <different adversary>, which appears at <Range> range."),
    f("Merciless (1)", "Passive", "When the <Adversary> is spotlighted, spotlight one additional ally without requiring a Fear to be spent to do so."),
    f("Tactician", "Action", "When you spotlight the <Adversary>, mark a Stress to also spotlight two allies within Close range."),
  ],
  Minion: [
    f("Minion (X)", "Passive", "The <Adversary> is defeated when they take any damage. For every X damage a PC deals to the <Adversary>, defeat an additional Minion within range the attack would succeed against.", true),
    f("Group Attack", "Action", "Spend a Fear to choose a target and spotlight all <Adversaries> within Close range of them. Those Minions move into Melee range of the target and make one shared attack roll. On a success, they deal <standard damage> physical damage each. Combine this damage.", true),
  ],
  Ranged: [
    f("Opportunity Shot", "Reaction", "When another adversary deals damage to a target within Far range of the <Adversary>, you can mark a Stress to add <extra damage> to the damage roll.", true),
    f("Opportunist", "Passive", "When two or more adversaries are within Very Close range of a creature, all damage the <Adversary> deals to that creature is doubled.", true),
    f("Hit Multiple Targets", "Reaction", "Spend a Fear to make an attack against # targets within Far range. Targets the <Adversary> succeeds against take <reduced damage>.", true),
  ],
  Skulk: [
    f("Ambush", "Action", "While Hidden, make an attack against a target within <Range> range. On a success, deal <increased damage> physical damage."),
    f("Cloaked", "Action", "Become Hidden until after the <Adversary>'s next attack. Attacks made while Hidden from this feature have advantage.", true),
  ],
  Social: [],
  Solo: [
    f("Relentless (X)", "Passive", "The <Adversary> can be spotlighted up to X times per GM turn. Spend Fear as usual to spotlight them.", true),
    f("Countdown to Something Bad", "Reaction", "Countdown (Loop 1d6). When <activation condition>, activate the countdown. When it triggers, the <Adversary> <does something powerful: makes an attack, forces a Reaction Roll>. All targets that <it succeeds against / fail> <negative outcome>."),
  ],
  Standard: [
    f("Too Many to Handle", "Passive", "When the <Adversary> is within Melee range of a creature and at least one other <Adversary> is within Close range, all attacks against that creature have advantage."),
    f("Pack Tactics", "Passive", "If the <Adversary> makes a successful standard attack and another <Adversary> is within Melee range of the target, deal <extra damage> physical damage instead of their standard damage and you gain a Fear."),
  ],
  Support: [
    f("AOE Condition", "Action", "Spend a Fear to make an attack against all targets within Very Close range. Targets the <Adversary> succeeds against become Restrained and Vulnerable <because of the fiction>. A target can break free, ending both conditions, with a successful <Trait> Roll."),
  ],
  Common: [
    f("Armor-Shredding Move", "Action", "Make a standard attack. On a success, the target must mark an Armor Slot without receiving its benefits (they can still use armor to reduce the damage). If they can't mark an Armor Slot, they must mark an additional HP."),
    f("Conditional Extra Damage", "Passive", "When the <Adversary> succeeds on a standard attack <because of a reason or condition>, they deal <higher damage> physical damage instead of their standard damage."),
    f("Cause Condition", "Action", "<Do something that would cause a temporary condition>. The target has the <Condition> condition. Targets with the <Condition> <what it does>, <timeframe or means of clearing it>."),
  ],
  Undead: [
    f("Ghost", "Passive", "The <Adversary> has resistance to physical damage. Mark a Stress to move up to Close range through solid objects.", true),
    f("Horrifying", "Passive", "Targets who mark HP from the <Adversary>'s attacks must also mark a Stress.", true),
    f("Unsettling", "Passive", "PCs that roll with Fear when attacking the <Adversary> mark a Stress."),
  ],
  Flying: [f("Flying", "Passive", "While flying, the <Adversary> gains a +3 bonus to their Difficulty.", true)],
};

/** Soft moves: used on a Success with Fear or Failure with Hope instead of a stat block move. */
export const SOFT_MOVES: Record<AdversaryType, string | null> = {
  Bruiser: "The <Adversary> roars in anger, preparing for its next strike. The next time the <Adversary> attacks, it gains an additional 1d4 to its attack roll.",
  Horde: "The <Adversaries> rally together, gaining strength. They clear 1 HP or 1 Stress.",
  Leader: "The <Adversary> encourages one of their allies, giving them advantage on their next attack roll.",
  Minion: "The <Adversary> moves into a better position, surrounding the target.",
  Ranged: "The <Adversary> focuses for their next attack, adding +X to the damage of their next attack if it hits.",
  Skulk: "The <Adversary> retreats to a better position, disengaging from the PCs.",
  Social: null,
  Solo: "Dependent on the adversary.",
  Standard: "The <Adversary> braces for the next attack. Their Difficulty increases by 1 until the next GM turn.",
  Support: "The <Adversary> clears a condition on themselves or someone else.",
};

export const COST_GUIDE = {
  stress:
    "Mark a Stress to: attack more than 1 target; increase damage by a die face or the number of dice; attack all targets in Very Close; do something spell-equivalent; impart conditions that aren't Restrained or Vulnerable; give other allies the spotlight at reduced damage (usually no more than 5); do a little more damage and push a target.",
  fear:
    "Spend a Fear (bigger move) to: increase die size and AoE damage; summon something; give other allies the spotlight without reducing their damage (usually no more than 5); start countdowns on characters; AoE bigger than Very Close; AoE moves that deal direct damage. Fear features should create a turning point or reversal in the scene.",
  momentumRelentless:
    "Momentum generates Fear on a successful attack. A Fear move that makes an attack becomes Fear-neutral when it hits: reserve that combination for truly difficult adversaries. Don't give both Momentum and Terrifying. Momentum on a Relentless adversary is very powerful: deliberate Solo/centerpiece only. Make sure the encounter has some way to generate Fear.",
};

/** Hit Point guidelines from the official Homebrew Kit. */
export const HP_GUIDE: Array<{ hp: string; meaning: string }> = [
  { hp: "1", meaning: "Defeated in a single successful hit regardless of damage. No thresholds. Cannon fodder (Minions)." },
  { hp: "2", meaning: "Can be defeated in one hit and definitely in two. Only needs a Major threshold." },
  { hp: "3", meaning: "Could be defeated in one big hit (one instance of Severe damage)." },
  { hp: "4-6", meaning: "Lasts a few hits without dragging. Safe default for Standards." },
  { hp: "7-9", meaning: "Tougher, likely around for the whole fight. Be cautious using many of these." },
  { hp: "10+", meaning: "Most difficult; makes the battle significantly longer. Usually one per fight, with lackeys." },
];

export const ENCOUNTER_GUIDE = [
  "The Battle Point budget covers the time between short rests.",
  "Mix roles; mono-typed encounters (only skulks, only ranged) don't work well.",
  "Fear expenditure is what makes encounters deadlier than the BP calculation suggests.",
  "Higher-tier adversaries shouldn't be used; a higher-tier Standard is roughly a lower-tier Bruiser (subtract 1 from Difficulty).",
  "Quick mixes: a Leader + minions equal to double the PCs + a couple of Ranged; a Bruiser + a Support + two Standards; a Solo + a damaging Event environment; a Leader + a Support + three Skulks.",
];

/**
 * Environment Difficulty by tier. The guide has no environment table; these ranges are the
 * spread of the 25 official environments bundled with BeastVault (one T1 outlier at 14).
 */
export const ENVIRONMENT_DIFFICULTY: Record<Tier, Range> = {
  1: [10, 12],
  2: [13, 15],
  3: [16, 18],
  4: [19, 21],
};

export const ENVIRONMENT_TYPES = ["Exploration", "Social", "Traversal", "Event"] as const;
export type EnvironmentType = (typeof ENVIRONMENT_TYPES)[number];

export const ENVIRONMENT_TYPE_GUIDES: Record<EnvironmentType, string> = {
  Exploration:
    "Mystery and discovery. Features show how PCs gain information (investigating, searching). Reactions: traps or consequences for missteps. May introduce an adversary keeping or seeking the secrets.",
  Social:
    "Interpersonal challenges. Features give special rules for social rolls (usually Presence), information/assistance from people, and key figures. Reactions rebuke social missteps. Combat-capable adversaries wait in the wings.",
  Traversal:
    "Physical obstacles and moving through them. Features set traversal rules, specific obstacles, and openings for other threats. Reactions: cost of failure or success with Fear (Stress, damage, an adversary strikes).",
  Event:
    "A specific occurrence that changes the scene (ambush, pitched battle). Features cover the exceptional circumstances, the forces involved, and PC options. Reactions pull a PC into danger or show they won't emerge unscathed.",
};

export const ENVIRONMENT_FEATURE_KINDS = [
  "Something the PCs can engage with: Knowledge/Presence rolls to learn things, NPCs to talk to, scenery to use.",
  "Summoning someone or doing some damage: bring in potential adversaries (usually costs Fear, spotlight them immediately) or a hazard that deals damage/Stress.",
  "Shift the environment: a change in circumstances reacting to PC actions, an off-screen threat, splitting the party, removing opportunities.",
  "A defining trait: what the environment exists to do; the main course. Gives the vibe.",
];
