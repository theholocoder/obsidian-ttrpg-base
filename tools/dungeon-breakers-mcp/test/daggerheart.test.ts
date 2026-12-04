import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { averageDamage, parseDamage } from "../src/dice.ts";
import {
  adversaryFromStatblock,
  halveDamage,
  renderAdversary,
  scaleAdversary,
  validateAdversary,
  type Adversary,
} from "../src/daggerheart/adversary.ts";
import { renderEnvironment, validateEnvironment, type Environment } from "../src/daggerheart/environment.ts";
import { validateEquipment } from "../src/daggerheart/items.ts";
import { checkFeatureText, type Issue } from "../src/daggerheart/style.ts";
import { FOLDERS, listNotes, parseStatblock, readNote } from "../src/vault.ts";

const warnings = (issues: Issue[]) => issues.filter((i) => i.level !== "info");

/** Tier 2 Assassin Poisoner, the Homebrew Kit's worked example. */
const poisoner: Adversary = {
  name: "Assassin Poisoner",
  tier: 2,
  type: "Skulk",
  desc: "A cunning scoundrel skilled in both poisons and ambushing.",
  motives: ["Anticipate", "get paid", "kill", "taint food and water"],
  difficulty: 14,
  thresholds: { major: 8, severe: 16 },
  hp: 4,
  stress: 4,
  atk: 3,
  weapon: "Poisoned Throwing Dagger",
  range: "Close",
  damage: "2d8+1",
  damageType: "phy",
  experiences: [{ name: "Intrusion", bonus: 2 }],
  features: [
    { name: "Grindletooth Venom", type: "Passive", desc: "Targets who mark HP from the Assassin's attacks are Vulnerable until they clear a HP." },
    { name: "Out of Nowhere", type: "Passive", desc: "The Assassin has advantage on attacks if they are Hidden." },
    {
      name: "Fumigation",
      type: "Action",
      desc: "Drop a smoke bomb that fills the air within Close range with smoke, Dizzying all targets in this area. Dizzied targets have disadvantage on their next action roll, then clear the condition.",
    },
  ],
};

describe("dice", () => {
  it("parses and averages damage", () => {
    assert.deepEqual(parseDamage("2d8+3"), { count: 2, die: 8, bonus: 3 });
    assert.deepEqual(parseDamage("4"), { count: 0, die: 0, bonus: 4 });
    assert.equal(averageDamage(parseDamage("2d10+2")!), 13);
    assert.equal(parseDamage("banana"), null);
  });

  it("halves horde damage like the guide (2d10+2 → 1d10+1)", () => {
    const half = halveDamage(parseDamage("2d10+2")!);
    assert.equal(averageDamage(half), 6.5);
  });
});

describe("adversaries", () => {
  it("accepts an official stat block without benchmark warnings", () => {
    assert.deepEqual(warnings(validateAdversary(poisoner)), []);
  });

  it("flags out-of-range numbers and style problems", () => {
    const issues = validateAdversary({
      ...poisoner,
      difficulty: 20,
      features: [
        { name: "Strike", type: "Action", desc: "Mark a stress to deal 2d8 phy damage to two targets." },
        { name: "Sneaky", type: "Passive", desc: "The Assassin is hidden." },
      ],
    });
    const text = issues.map((i) => i.message).join("\n");
    assert.match(text, /Difficulty 20 is above/);
    assert.match(text, /reordered/);
    assert.match(text, /Capitalize game terms: Stress/);
    assert.match(text, /Bold damage dice/);
    assert.match(text, /physical/);
    assert.match(text, /Use digits/);
  });

  it("requires Minion and Horde features", () => {
    const minion = validateAdversary({ ...poisoner, type: "Minion", tier: 1, thresholds: undefined, hp: 1, stress: 1, atk: -1, difficulty: 11, damage: "2" });
    assert.ok(minion.some((i) => /Minion \(X\)/.test(i.message)));
    const horde = validateAdversary({ ...poisoner, type: "Horde", features: [] });
    assert.ok(horde.some((i) => i.level === "error" && i.field === "hordePerHp"));
  });

  it("round-trips through the BeastVault block", () => {
    const md = renderAdversary(poisoner);
    assert.match(md, /^---\nid: assassin_poisoner\ntype: adversary\n/);
    const back = adversaryFromStatblock(parseStatblock(md)!);
    assert.deepEqual(back, { ...poisoner, hordePerHp: undefined });
  });

  it("scales like the guide's Bladed Guard example", () => {
    const guard: Adversary = {
      ...poisoner,
      name: "Bladed Guard",
      type: "Standard",
      tier: 1,
      difficulty: 12,
      thresholds: { major: 5, severe: 9 },
      hp: 5,
      stress: 2,
      atk: 1,
      damage: "1d6+1",
      features: [],
    };
    const expected = {
      2: [14, 8, 17, 5, 2, 2],
      3: [16, 15, 32, 6, 3, 3],
      4: [18, 25, 47, 6, 4, 4],
    } as const;
    for (const t of [2, 3, 4] as const) {
      const { adversary: a } = scaleAdversary(guard, t);
      assert.deepEqual([a.difficulty, a.thresholds!.major, a.thresholds!.severe, a.hp, a.stress, a.atk], expected[t], `T${t}`);
      assert.equal(parseDamage(a.damage)!.count, t);
    }
    const down = scaleAdversary(scaleAdversary(guard, 4).adversary, 1).adversary;
    assert.deepEqual([down.difficulty, down.thresholds, down.hp, down.stress, down.atk], [12, { major: 5, severe: 9 }, 5, 2, 1]);
  });

  it("shifts roll Difficulties and rescales Minion (X)", () => {
    const rat: Adversary = {
      ...poisoner,
      type: "Minion",
      tier: 1,
      thresholds: undefined,
      difficulty: 10,
      hp: 1,
      stress: 1,
      atk: -2,
      damage: "1",
      features: [
        { name: "Minion (3)", type: "Passive", desc: "The Rat is defeated when they take any damage. For every 3 damage a PC deals to the Rat, defeat an additional Minion within range the attack would succeed against." },
        { name: "Bite", type: "Action", desc: "The target must succeed on an Agility Reaction Roll (11) or be Restrained." },
      ],
    };
    const { adversary } = scaleAdversary(rat, 3);
    assert.equal(adversary.features[0].name, "Minion (8)");
    assert.match(adversary.features[0].desc, /For every 8 damage/);
    assert.match(adversary.features[1].desc, /Roll \(15\)/);
    assert.equal(adversary.damage, "7");
  });

  it("keeps scaled damage inside the role's damage benchmark", () => {
    const scav: Adversary = { ...poisoner, type: "Ranged", difficulty: 14, thresholds: { major: 8, severe: 16 }, hp: 4, stress: 3, atk: 3, damage: "2d10+3", features: [] };
    const { adversary } = scaleAdversary(scav, 3);
    const avg = averageDamage(parseDamage(adversary.damage)!);
    assert.ok(avg >= 15 && avg <= 18, `${adversary.damage} = ${avg}`);
  });

  it("refuses to scale Social adversaries", () => {
    assert.throws(() => scaleAdversary({ ...poisoner, type: "Social" }, 3), /Social/);
  });

  it("reads every adversary note in the vault", () => {
    for (const p of listNotes(FOLDERS.adversaries)) {
      const block = parseStatblock(readNote(p));
      if (!block) continue;
      const a = adversaryFromStatblock(block);
      assert.ok(a.name && a.tier, p);
    }
  });
});

describe("environments", () => {
  const market: Environment = {
    name: "Bustling Marketplace",
    tier: 1,
    type: "Social",
    desc: "The economic heart of the settlement.",
    impulses: ["Buy low, and sell high", "tempt and tantalize with wares from near and far"],
    difficulty: 10,
    adversaries: [{ group: "Guards", members: ["Bladed Guard", "Head Guard"] }, { members: ["Masked Thief", "Merchant"] }],
    features: [
      { name: "Crowd Closes In", type: "Reaction", desc: "When one of the PCs splits from the group, the crowds shift and cut them off from the party.", flavor: "Where does the crowd's movement carry them?" },
      { name: "Tip the Scales", type: "Passive", desc: "PCs can gain advantage on a Presence Roll by offering a handful of gold as part of the interaction.", flavor: "Will any coin be accepted?" },
      { name: "Unexpected Find", type: "Action", desc: "Reveal to the PCs that one of the merchants has something they want or need.", flavor: "What cost beyond gold?" },
    ],
  };

  it("accepts the Homebrew Kit marketplace (order fixed on render)", () => {
    const issues = validateEnvironment(market);
    assert.deepEqual(warnings(issues), []);
    assert.ok(issues.some((i) => /reordered/.test(i.message)));
    const block = parseStatblock(renderEnvironment(market))!;
    assert.deepEqual((block.features as Array<{ type: string }>).map((f) => f.type), ["Passive", "Action", "Reaction"]);
    assert.equal(block.adversaries, "Guards (Bladed Guard, Head Guard), Masked Thief, Merchant");
  });

  it("rejects Stress costs on environments", () => {
    const issues = validateEnvironment({ ...market, features: [{ name: "Quake", type: "Action", desc: "Mark a Stress to shake the ground." }] });
    assert.ok(issues.some((i) => /no Stress/.test(i.message)));
  });
});

describe("equipment", () => {
  it("accepts core weapons", () => {
    const base = { kind: "weapon", tier: 1, category: "Primary", trait: "Agility", range: "Melee", damageType: "phy" } as const;
    assert.deepEqual(warnings(validateEquipment({ ...base, name: "Broadsword", damage: "d8", burden: "One-Handed", feature: { name: "Reliable", desc: "+1 to attack rolls" } })), []);
    assert.deepEqual(warnings(validateEquipment({ ...base, name: "Greatsword", trait: "Strength", damage: "d10+3", burden: "Two-Handed", feature: { name: "Massive", desc: "−1 to Evasion; on a successful attack, roll an additional damage die and discard the lowest result." } })), []);
  });

  it("warns on a strong weapon with a positive feature", () => {
    const issues = validateEquipment({ kind: "weapon", name: "Overkill", tier: 1, category: "Primary", trait: "Agility", range: "Melee", damage: "d12+3", damageType: "phy", burden: "One-Handed", feature: { name: "Reliable", desc: "+1 to attack rolls" } });
    assert.ok(issues.some((i) => i.level === "warning" && i.field === "damage"));
  });

  it("checks armor against the tier table", () => {
    const issues = validateEquipment({ kind: "armor", name: "Plate", tier: 1, thresholds: { major: 8, severe: 17 }, score: 4, feature: { name: "Flexible", desc: "+1 to Evasion" } });
    assert.ok(issues.some((i) => /beneficial feature/.test(i.message)));
  });
});

describe("style", () => {
  it("accepts well-formed text", () => {
    const issues: Issue[] = [];
    checkFeatureText("f", "Mark a Stress to make an attack against all targets within Close range. Targets the Bruiser succeeds against take **2d10+4** physical damage.", issues);
    assert.deepEqual(issues, []);
  });
});
