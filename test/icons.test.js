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

// The checks below compare areas of the built paths with the painted source.
// `path` is the light, `secondaryPath` is the shell.

const item = (d) => new paper.CompoundPath(d);
const areaOf = (shape) => Math.abs(shape.area);
const TOLERANCE = 0.05;

test("the shell is the painted shell with the light cut out", async () => {
  for (const name of twoTone) {
    const icon = await getIcon(name);
    const shell = item(icon.secondaryPath);
    const inLight = areaOf(shell.intersect(item(source[name].light), { insert: false }));
    assert.ok(inLight < TOLERANCE, `${name}: the shell covers ${inLight} of the light`);
    const outside = areaOf(shell.subtract(item(source[name].shell), { insert: false }));
    assert.ok(outside < TOLERANCE, `${name}: ${outside} of the shell is outside the painted shell`);
  }
});

test("the light sticks out nowhere", async () => {
  // It lies inside the painted shell and light together.
  for (const name of twoTone) {
    const icon = await getIcon(name);
    const painted = item(source[name].shell).unite(item(source[name].light), { insert: false });
    const outside = areaOf(item(icon.path).subtract(painted, { insert: false }));
    assert.ok(outside < TOLERANCE, `${name}: ${outside} of the light sticks out`);
  }
});

test("the light keeps all of the painted light", async () => {
  for (const name of twoTone) {
    const icon = await getIcon(name);
    const missing = areaOf(item(source[name].light).subtract(item(icon.path), { insert: false }));
    assert.ok(missing < TOLERANCE, `${name}: ${missing} of the painted light is missing`);
  }
});

test("both parts together have the silhouette of the painted icon", async () => {
  for (const name of twoTone) {
    const icon = await getIcon(name);
    const painted = item(source[name].shell).unite(item(source[name].light), { insert: false });
    const built = item(icon.path).unite(item(icon.secondaryPath), { insert: false });
    const missing = areaOf(painted.subtract(built, { insert: false }));
    const extra = areaOf(built.subtract(painted, { insert: false }));
    assert.ok(missing < TOLERANCE, `${name}: ${missing} of the painted icon is missing`);
    assert.ok(extra < TOLERANCE, `${name}: ${extra} lies outside the painted icon`);
  }
});

test("the light reaches under the shell only in a hairline", async () => {
  // At most a band of 0.15 units along the light's outline.
  for (const name of twoTone) {
    const icon = await getIcon(name);
    const overlap = areaOf(item(icon.path).intersect(item(icon.secondaryPath), { insert: false }));
    const band = 0.15 * item(source[name].light).length;
    assert.ok(overlap <= band * 1.05, `${name}: overlap area ${overlap}, band ${band}`);
  }
});

test("where the light was painted over the shell, it reaches under the shell", async () => {
  for (const name of twoTone) {
    const painted = areaOf(
      item(source[name].shell).intersect(item(source[name].light), { insert: false })
    );
    if (painted < 0.01) continue;
    const icon = await getIcon(name);
    const overlap = areaOf(item(icon.path).intersect(item(icon.secondaryPath), { insert: false }));
    assert.ok(overlap > 0.5, `${name}: overlap area ${overlap}`);
  }
});
