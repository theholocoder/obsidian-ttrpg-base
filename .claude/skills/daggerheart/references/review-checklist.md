# Homebrew review checklist

Common ways homebrew drifts from Daggerheart's math and feel. Use as a prompt, not a form: report only what applies.

## Any mechanic

- **Cost matches payoff.** Hope buys player-facing power (Help, Experiences, Hope features at 3). Stress is the usual cost of a once-in-a-while burst. Fear is the GM's currency; a player ability should never hand the GM Fear as a "cost" unless the SRD has a precedent.
- **No free advantage loops.** Effects that refund their own cost, stack advantage dice, or give guaranteed success are red flags. Advantage dice don't stack: only the highest counts.
- **Uses the existing vocabulary.** Conditions (Hidden, Restrained, Vulnerable), ranges, countdowns, reaction rolls with a Difficulty. A new keyword needs a reason.
- **Respects the spotlight.** Effects that take several actions to resolve or freeze other players out are costly at the table.
- **Tier-appropriate numbers.** Compare damage and Difficulty with the tier tables (`adversaries-rules.md` benchmarks, `equipment.md` weapon tables, MCP guidelines).

## Adversaries

- Benchmarks per type and tier come from the MCP (`adversary_guidelines`); the validator reports deviations.
- Every feature should make the role readable: a Bruiser hits hard and shoves, a Skulk punishes isolation, a Leader commands allies, a Support debuffs or heals.
- Solos and Leaders want at least one Fear feature (a big swing the GM spends Fear on) and usually Relentless (X) for Solos.
- Minions need `Minion (X)` and a Group Attack; Hordes need a Horde (X/HP) type and a halved-damage note when below half HP.
- Experiences are narrow and flavorful (*Tracker +3*), not "+2 to everything".
- Watch the Fear feedback loop: Momentum plus Terrifying, or "spend a Fear … gain a Fear".

## Environments

- Difficulty by tier: T1 10-12, T2 13-15, T3 16-18, T4 19-21 (spread of the official environments).
- 3-5 features, at least one Fear feature, each with a flavor question.
- Features shape the scene (hazard, pressure, opportunity); they don't cost Stress to activate.
- Adversary list matches the tier and the fiction.

## Items, weapons, armor

- Weapons: damage die and modifier match the tier table for range and burden; a positive feature is paid for with a lower die or a drawback (`create_item` validator).
- Armor: thresholds and Armor Score match the tier row; a beneficial feature is paid for with lower thresholds or score, a protective edge with a drawback (SRD Gambeson: Flexible +1 Evasion but the lowest thresholds; Chainmail: higher thresholds but Heavy −1 Evasion).
- Consumables: one-shot effects; compare to SRD consumables of the same rarity roll.

## Domain cards and ancestry features

- Compare to 2-3 official cards of the same level in the same or neighboring domain. Recall cost tracks power (0 for small utility, 1-2 for strong, 3+ for spotlight-stealing).
- Damage cards use Proficiency for dice count ("d8+3 … using your Proficiency").
- Ancestry: exactly 2 features, mostly utility or narrative, rarely raw combat bonuses.
