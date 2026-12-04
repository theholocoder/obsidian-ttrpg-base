# driftways-mcp

Local MCP server for the Driftways vault: random names and Daggerheart stat block builders.
Runs on Node ≥ 22.18 (TypeScript executed directly, no build step).

```sh
cd tools/driftways-mcp
npm install
npm test          # node:test suite
npm run typecheck
```

Registered for Claude Code in `/.mcp.json` and for opencode in `/opencode.json`.
The vault root defaults to three levels above `src/`; override with `DRIFTWAYS_VAULT`.

## Tools

| Tool | Purpose |
| --- | --- |
| `list_ancestries`, `generate_names` | Names by ancestry (French labels accepted) and gender. `scifi` = cyberpunk names. Skips names used in `2. Univers/Personnages`. |
| `adversary_guidelines`, `create_adversary`, `scale_adversary` | Benchmarks per tier and type, validation, BeastVault note in `3. Mécaniques/Adversaries`. |
| `environment_guidelines`, `create_environment` | Same for environments, in `3. Mécaniques/Environments`. |
| `item_guidelines`, `create_item` | Weapons, armor, items, consumables, in `3. Mécaniques/Items`. |
| `list_statblocks`, `read_statblock` | Read what already exists in the vault. |

`create_*` tools never overwrite unless `overwrite: true`, and `dryRun: true` returns the rendered note without writing.
Issues come back as `error` (blocks writing), `warning` (fix or justify) or `info`.

## Sources

- `src/daggerheart/tables.ts`: adversary benchmarks, scaling deltas, feature library and soft moves from
  *Making Custom Adversaries v1.6* (`z_Documentation/`). HP guide from the official *Homebrew Kit*.
  Environment Difficulty ranges are the spread of the official environments bundled with BeastVault.
- `src/daggerheart/items.ts`: weapon and armor tables and features from the *Homebrew Kit*.

## Name tables

`data/names/<ancestry>.json`:

```json
{
  "first": { "male": [], "female": [], "neutral": [] },
  "last": ["…"]
}
```

`last` may also be split by gender (`{ "male": [], "female": [], "neutral": [] }`) or be `[]` for
ancestries without surnames. To add an ancestry, create its file and add it to `ANCESTRIES` in `src/names.ts`.
