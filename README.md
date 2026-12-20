# hass-kongo09-icons

A personal icon pack for Home Assistant. The icons use the prefix `kongo09:` and work in every card that takes an icon.

## Icons

| | Name | Two-tone |
|---|---|---|
| ![xmas-star](./svg/xmas-star.svg) | `kongo09:xmas-star` | |
| ![xmas-stars](./svg/xmas-stars.svg) | `kongo09:xmas-stars` | |
| ![circle](./svg/circle.svg) | `kongo09:circle` | |
| ![roborock](./svg/roborock.svg) | `kongo09:roborock` | |
| ![ceiling-light](./svg/ceiling-light.svg) | `kongo09:ceiling-light` | yes |
| ![spot-light](./svg/spot-light.svg) | `kongo09:spot-light` | yes |
| ![wall-light](./svg/wall-light.svg) | `kongo09:wall-light` | yes |
| ![hanging-light](./svg/hanging-light.svg) | `kongo09:hanging-light` | yes |
| ![annex-light](./svg/annex-light.svg) | `kongo09:annex-light` | yes |
| ![pirce-light](./svg/pirce-light.svg) | `kongo09:pirce-light` | yes |
| ![desk-light](./svg/desk-light.svg) | `kongo09:desk-light` | yes |
| ![lightbulb-group](./svg/lightbulb-group.svg) | `kongo09:lightbulb-group` | yes |

The icon picker lists all of them. Search for the name or for words like "licht", "lamp" or "spot".

## Install

The pack needs Home Assistant 2023.11 or later.

### Marketplace

[![Open this repository in the Marketplace of your Home Assistant.](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=kongo09&repository=hass-kongo09-icons&category=plugin)

1. Select the button above. It opens the pack in the Marketplace and adds it as a custom repository.
2. Install "Personal kongo09 Icon Pack". The dashboard resource is added for you.
3. Reload the browser.

The button needs Home Assistant 2026.11 or later. Without it, add `https://github.com/kongo09/hass-kongo09-icons` as a custom repository of the type dashboard in the Marketplace yourself.

### Manual

1. Copy `dist/hass-kongo09-icons.js` to `<config>/www/`.
2. Add it as a dashboard resource under Settings › Dashboards › Resources:

   ```yaml
   url: /local/hass-kongo09-icons.js?v=2.0.0
   type: module
   ```

3. Reload the browser. Change the `?v=` value after each update, so the browser loads the new file.

## Use

```yaml
type: tile
entity: light.desk
icon: kongo09:desk-light
```

## Two-tone icons

The light icons have two parts. The light is the first part and the shell of the lamp is the second.

In a normal card you don't need to set anything. The light shows in the state colour, and the shell in the same colour at half opacity.

A card can colour the two parts on its own with CSS variables on the icon:

| Variable | Sets | Default |
|---|---|---|
| `--icon-primary-color` | colour of the light | the icon colour |
| `--icon-secondary-color` | colour of the shell | the icon colour |
| `--icon-primary-opacity` | opacity of the light | 1 |
| `--icon-secondary-opacity` | opacity of the shell | 0.5 |

Home Assistant releases up to 2026.12 read the opacity variables only under a misspelled name, `--icon-primary-opactity` and `--icon-secondary-opactity`. Set both spellings to be safe.

In a light theme, a pale state colour can make the shell too faint. A theme can raise `--icon-secondary-opacity` in its light mode, for example to 0.6.

An example with [button-card](https://github.com/custom-cards/button-card): when the lamp is on, the light shows in the accent colour and the shell is solid.

```yaml
type: custom:button-card
entity: light.desk
icon: kongo09:desk-light
state:
  - value: "on"
    styles:
      icon:
        - --icon-primary-color: var(--accent-color)
        - --icon-secondary-color: var(--primary-text-color)
        - --icon-secondary-opacity: 1
        - --icon-secondary-opactity: 1
```

## Upgrade

From version 1:

- Icon names are now kebab-case, like `kongo09:spot-light`. The underscore names of version 1, like `kongo09:spot_light`, still work, but the icon picker no longer lists them.
- The light icons are two-tone. In cards that set no variables, their shell now shows at half opacity.
- The pack registers only through Home Assistant's `window.customIcons`. Remove an `extra_module_url` entry or a resource of the type `js` for this pack, and use a resource of the type `module`.

From 2.0.0-beta1 or 2.0.0-beta2:

- The two parts swapped roles: the first part (`path`) is now the light. Cards that set the colour variables must swap `--icon-primary-color` and `--icon-secondary-color`.

## Develop

`src/icons.js` holds every icon. `npm run build` writes `dist/hass-kongo09-icons.js` and the previews in `svg/`. `npm test` builds and runs the tests. Open `test/preview.html` in a browser to check the icons by eye.

## Thanks

Thanks to @hulkhaugen and @thomasloven: version 1 of this pack was based on hass-bha-icons and hass-fontawesome.
