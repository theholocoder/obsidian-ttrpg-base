# Stat blocks in the vault (BeastVault format)

The vault renders adversaries and environments with the BeastVault plugin, from a fenced ```daggerheart YAML block. The driftways MCP tools (`create_adversary`, `create_environment`, `create_item`) produce this format and validate it, so use them. Read this file when you must write or repair a block by hand, or explain one.

## Adversary

````markdown
---
id: assassin_poisoner
type: adversary
system: daggerheart
tags:
  - adversary
---

```daggerheart
name: Assassin Poisoner
tier: 2
type: Skulk
desc: A cunning scoundrel skilled in both poisons and ambushing.
motives: Anticipate, get paid, kill, taint food and water
difficulty: 14
thresholds: 8/16
hp: 4
stress: 4
attack: 3
weapon: Poisoned Throwing Dagger
range: Close
damage: 2d8+1 phy
xp: Intrusion +2
features:
  - name: Grindletooth Venom
    type: Passive
    desc: Targets who mark HP from the Assassin's attacks are Vulnerable until they clear a HP.
  - name: Fumigation
    type: Action
    desc: Drop a smoke bomb that fills the air within Close range with smoke, Dizzying all targets in this area. Dizzied targets have disadvantage on their next action roll, then clear the condition.
```
````

- `id`: title lowercased, spaces → `_` (the vault's Templater convention).
- `type`: Bruiser, Horde, Leader, Minion, Ranged, Skulk, Social, Solo, Standard, Support. A Horde is written `Horde (X/HP)`.
- `thresholds`: `Major/Severe`. Minions have none (omit the key).
- `attack` is a signed number; `damage` is `XdY+Z phy|mag`; `xp` is a comma list `Name +N`.
- `features` in order: Passives, Actions, Reactions. A Fear feature is an Action or Reaction whose text starts with "Spend a Fear".

## Environment

```yaml
name: Bustling Marketplace
tier: 1
type: Social            # Exploration, Social, Traversal, Event
desc: The economic heart of the settlement.
impulses: Buy low and sell high, tempt and tantalize with wares from near and far
difficulty: 10
adversaries: Guards (Bladed Guard, Head Guard), Masked Thief, Merchant
features:
  - name: Tip the Scales
    type: Passive
    desc: PCs can gain advantage on a Presence Roll by offering a handful of gold as part of the interaction.
    flavor: Will any coin be accepted?
```

Each environment feature ends with a `flavor` question that prompts the GM ("What cost beyond gold?"). Environments never cost Stress; they spend Fear.

## Wording conventions (from the official style guide)

The MCP validator flags most of these. Keep them when writing by hand:

- Capitalize game terms: Hope, Fear, Stress, HP, Evasion, Armor Slot, ranges (Very Close…), conditions (Hidden, Restrained, Vulnerable), thresholds (Major, Severe), traits.
- Bold damage dice in feature text: **2d8+4**. Write "physical"/"magic" damage in prose; `phy`/`mag` only in the `damage` field.
- Reaction rolls state their Difficulty: *Agility Reaction Roll (14)*.
- Digits, not words: "2 targets".
- "HP", never "Hit Points"; "magic damage", never "magical damage".
- Refer to the creature by its short name ("the Assassin"); use "you" for the GM ("you gain a Fear").
- Keep features to a few sentences. The GM reads them mid-combat.
- Never pair *Momentum* and *Terrifying*, and a feature that spends Fear must not also generate Fear.

## Items

Items are plain notes (BeastVault has no item block). `create_item` writes the stats in frontmatter and a short description. Weapons follow the SRD tables in `srd/equipment.md`; armor follows the armor tables.
