/** Damage expressions as written on Daggerheart stat blocks: "2d8+3", "1d20", "4" (flat, minions). */
export type DamageExpr = { count: number; die: number; bonus: number };

const DICE_RE = /^\s*(?:(\d+)\s*d\s*(\d+))?\s*([+-]\s*\d+)?\s*$/i;

export function parseDamage(expr: string): DamageExpr | null {
  const flat = expr.trim().match(/^(\d+)$/);
  if (flat) return { count: 0, die: 0, bonus: Number(flat[1]) };
  const m = expr.match(DICE_RE);
  if (!m || !m[1]) return null;
  return {
    count: Number(m[1]),
    die: Number(m[2]),
    bonus: m[3] ? Number(m[3].replace(/\s/g, "")) : 0,
  };
}

export function averageDamage(d: DamageExpr): number {
  return d.count * ((d.die + 1) / 2) + d.bonus;
}

export function formatDamage(d: DamageExpr): string {
  if (d.count === 0) return String(d.bonus);
  const bonus = d.bonus === 0 ? "" : d.bonus > 0 ? `+${d.bonus}` : String(d.bonus);
  return `${d.count}d${d.die}${bonus}`;
}

/** Splits a stat block damage field ("2d8+3 phy") into expression and damage type. */
export function splitDamageField(field: string): { expr: string; type: "phy" | "mag" | null } {
  const m = field.trim().match(/^(.*?)\s+(phy|mag)$/i);
  if (!m) return { expr: field.trim(), type: null };
  return { expr: m[1], type: m[2].toLowerCase() as "phy" | "mag" };
}
