---
id: ice_burrower
type: adversary
system: daggerheart
tags:
  - adversary
---

```daggerheart
name: Ice Burrower
tier: 2
type: Solo
desc: A horse-sized segmented insect with a frost-white carapace rimed with icicles, wide digging claws, and round jaws dripping a freezing blue fluid that steams on the ice.
motives: Burrow under the ice, Erupt beneath the loudest prey, Drag away, Feed
difficulty: 15
thresholds: 12/23
hp: 8
stress: 4
attack: 3
weapon: Claws
range: Very Close
damage: 2d10+4 phy
xp: Tremor Sense +3
features:
  - name: Relentless (2)
    type: Passive
    desc: The Burrower can be spotlighted up to 2 times per GM turn. Spend Fear as usual to spotlight them.
  - name: Frozen Carapace
    type: Passive
    desc: The Burrower is resistant to physical damage.
  - name: Ice Eruption
    type: Action
    desc: Mark a Stress to have the Burrower burst out of the ice. All creatures within Very Close range must succeed on an Agility Reaction Roll (14) or be knocked over, making them Vulnerable until they next act.
  - name: Frost Spray
    type: Action
    desc: Make an attack against all targets in front of the Burrower within Close range. Targets the Burrower succeeds against take **2d8+3** physical damage and must mark an Armor Slot without receiving its benefits as the frost cracks their gear (they can still use armor to reduce the damage). If they can't mark an Armor Slot, they must mark an additional HP and you gain a Fear.
  - name: Thaw
    type: Reaction
    desc: "When the Burrower takes damage from fire or intense heat, its carapace cracks: it loses Frozen Carapace until the end of the scene."
  - name: Shattered Ice
    type: Reaction
    desc: When the Burrower takes Severe damage, its freezing blood sprays all creatures within Close range, dealing **1d10+3** physical damage. The ice within Very Close range turns slick and brittle, and all creatures other than the Burrower who move through it take **1d8** physical damage.
```
