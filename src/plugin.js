// The build puts ICONS and VERSION above this code. See scripts/build.js.

const warned = new Set();

// Names are kebab-case. The underscore names of v1 still resolve.
const canonical = (name) => String(name).replaceAll("_", "-");

async function getIcon(name) {
  const key = canonical(name);
  if (!Object.hasOwn(ICONS, key)) {
    if (!warned.has(key)) {
      warned.add(key);
      console.warn(`hass-kongo09-icons: unknown icon "kongo09:${name}"`);
    }
    return { path: "" };
  }
  const { path, secondaryPath } = ICONS[key];
  return secondaryPath ? { path, secondaryPath } : { path };
}

async function getIconList() {
  return Object.entries(ICONS).map(([name, icon]) => ({
    name,
    keywords: icon.keywords,
  }));
}

window.customIcons ??= {};
window.customIcons.kongo09 = { getIcon, getIconList };

console.info(
  `%c HASS-KONGO09-ICONS %c Version ${VERSION} `,
  "color: orange; font-weight: bold; background: black",
  "color: white; font-weight: bold; background: dimgray"
);
