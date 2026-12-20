// Tests run against the built plugin in dist/, the file Home Assistant loads.
import assert from "node:assert/strict";
import { test } from "node:test";
import paper from "paper";
import source from "../src/icons.js";

const warnings = [];
globalThis.window = {};
console.info = () => {};
console.warn = (message) => warnings.push(message);
await import("../dist/hass-kongo09-icons.js");
const { getIcon, getIconList } = window.customIcons.kongo09;

paper.setup(new paper.Size(24, 24));
const names = Object.keys(source);
const twoTone = names.filter((name) => source[name].shell);

const V1_NAMES = [
  "xmas_star",
  "xmas_stars",
  "circle",
  "roborock",
  "ceiling_light",
  "spot_light",
  "wall_light",
  "hanging_light",
  "annex_light",
  "pirce_light",
];

test("registers only through window.customIcons", () => {
  assert.deepEqual(Object.keys(window), ["customIcons"]);
  assert.deepEqual(Object.keys(window.customIcons), ["kongo09"]);
});

test("every icon has a non-empty path", async () => {
  for (const name of names) {
    const icon = await getIcon(name);
    assert.equal(typeof icon.path, "string", name);
    assert.ok(icon.path.length > 0, name);
  }
});

test("two-tone icons have a secondary path, the others have none", async () => {
  for (const name of names) {
    const icon = await getIcon(name);
    if (twoTone.includes(name)) {
      assert.equal(typeof icon.secondaryPath, "string", name);
      assert.ok(icon.secondaryPath.length > 0, name);
    } else {
      assert.ok(!("secondaryPath" in icon), name);
    }
  }
});

test("the eight light icons are two-tone", () => {
  assert.deepEqual(twoTone.toSorted(), [
    "annex-light",
    "ceiling-light",
    "desk-light",
    "hanging-light",
    "lightbulb-group",
    "pirce-light",
    "spot-light",
    "wall-light",
  ]);
});

test("every v1 name still resolves", async () => {
  for (const name of V1_NAMES) {
    assert.ok((await getIcon(name)).path.length > 0, name);
  }
});

test("underscore and kebab-case give the same icon", async () => {
  for (const name of names) {
    assert.deepEqual(await getIcon(name.replaceAll("-", "_")), await getIcon(name), name);
  }
});

test("the picker lists every icon once, in kebab-case, with keywords", async () => {
  const list = await getIconList();
  assert.deepEqual(list.map((item) => item.name), names);
  for (const item of list) {
    assert.ok(!item.name.includes("_"), item.name);
    assert.ok(Array.isArray(item.keywords) && item.keywords.length > 0, item.name);
  }
});

test("the picker finds the light icons by 'licht'", async () => {
  const list = await getIconList();
  const found = list.filter((item) => item.keywords.includes("licht")).map((item) => item.name);
  assert.deepEqual(found.toSorted(), twoTone.toSorted());
});

test("an unknown name gives an empty path and one warning", async () => {
  warnings.length = 0;
  assert.deepEqual(await getIcon("no-such-icon"), { path: "" });
  assert.deepEqual(await getIcon("no_such_icon"), { path: "" });
  assert.deepEqual(await getIcon("constructor"), { path: "" });
  assert.equal(warnings.filter((w) => w.includes("no-such-icon") || w.includes("no_such_icon")).length, 1);
});

test("shell and light overlap only in a hairline along the light's edge", async () => {
  // The shell reaches 0.15 units under the light, to hide the seam. So the
  // overlap is at most a band of that width along the light's outline.
  for (const name of twoTone) {
    const icon = await getIcon(name);
    const shell = new paper.CompoundPath(icon.path);
    const light = new paper.CompoundPath(icon.secondaryPath);
    const overlap = Math.abs(shell.intersect(light, { insert: false }).area);
    const band = 0.15 * light.length;
    assert.ok(overlap <= band * 1.05, `${name}: overlap area ${overlap}, band ${band}`);
  }
});

test("where the light was painted over the shell, the shell reaches under it", async () => {
  for (const name of twoTone) {
    const painted = Math.abs(
      new paper.CompoundPath(source[name].shell).intersect(
        new paper.CompoundPath(source[name].light),
        { insert: false }
      ).area
    );
    if (painted < 0.01) continue;
    const icon = await getIcon(name);
    const overlap = Math.abs(
      new paper.CompoundPath(icon.path).intersect(
        new paper.CompoundPath(icon.secondaryPath),
        { insert: false }
      ).area
    );
    assert.ok(overlap > 1, `${name}: overlap area ${overlap}`);
  }
});

test("cutting out the light loses nothing of the painted icon", async () => {
  // Shell and light together cover the same area as the painted original.
  for (const name of twoTone) {
    const icon = await getIcon(name);
    const painted = new paper.CompoundPath(source[name].shell).unite(
      new paper.CompoundPath(source[name].light),
      { insert: false }
    );
    const built = new paper.CompoundPath(icon.path).unite(
      new paper.CompoundPath(icon.secondaryPath),
      { insert: false }
    );
    const difference = Math.abs(Math.abs(painted.area) - Math.abs(built.area));
    assert.ok(difference < 0.05, `${name}: area differs by ${difference}`);
  }
});
