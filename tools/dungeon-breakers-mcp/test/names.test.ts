import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { ANCESTRIES, generateNames, loadTable, resolveAncestry } from "../src/names.ts";

describe("names", () => {
  it("has a table for every ancestry, with first names for each gender", () => {
    for (const { id } of ANCESTRIES) {
      const t = loadTable(id);
      for (const g of ["male", "female", "neutral"] as const) assert.ok(t.first[g].length > 0, `${id}.${g}`);
    }
  });

  it("resolves French labels and aliases", () => {
    assert.equal(resolveAncestry("Nain"), "dwarf");
    assert.equal(resolveAncestry("gobelin"), "goblin");
    assert.equal(resolveAncestry("cyberpunk"), "scifi");
    assert.equal(resolveAncestry("Lithoïde"), "lithoid");
    assert.equal(resolveAncestry("wookiee"), null);
  });

  it("generates distinct names from the requested gender table", () => {
    const names = generateNames({ ancestry: "dwarf", gender: "female", count: 10, avoidExisting: false });
    assert.equal(new Set(names).size, 10);
    const females = new Set(loadTable("dwarf").first.female);
    for (const n of names) assert.ok(females.has(n.split(" ")[0]), n);
  });

  it("returns first names only when the ancestry has no surnames", () => {
    const [name] = generateNames({ ancestry: "faerie", count: 1, avoidExisting: false });
    const all = Object.values(loadTable("faerie").first).flat();
    assert.ok(all.includes(name), name);
  });
});
