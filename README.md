# Blue Maniac

AMOLED-black Spicetify theme with a vibrant blue accent. Five color schemes,
an in-app scheme switcher, a cover-driven accent and an "Extreme AMOLED" mode.

## Install

**Windows:** extract the zip and run `install.ps1` (right-click > Run with PowerShell).
**Linux / macOS:** run `./install.sh`.

### Manual
1. Run `spicetify path userdata` and open the `Themes` folder.
2. Create `Themes/BlueManiac` and put `color.ini`, `user.css` and `theme.js`
   **directly inside it** (no nested folder).
3. Apply:
```
spicetify config current_theme BlueManiac color_scheme base
spicetify config inject_css 1 replace_colors 1 overwrite_assets 1 inject_theme_js 1
spicetify apply
```

## Color schemes
| Name          | `color_scheme` | Accent    | Look                  |
|---------------|----------------|-----------|-----------------------|
| Royal Blue    | `base`         | `#0088F9` | the original palette  |
| Electric Blue | `electric`     | `#2962FF` | intense blue          |
| Ultramarine   | `ultra`        | `#3A4BFF` | deep blue             |
| Neon Cyan     | `neon`         | `#00E5FF` | bright cyan           |
| Turquoise     | `turquoise`    | `#00D4B8` | blue-green            |

Switch from the terminal (`spicetify config color_scheme ultra` then
`spicetify apply`) or **in-app**: avatar menu > **Blue Maniac**
(requires `inject_theme_js 1`).

## Avatar menu > Blue Maniac
- **Color schemes** — switch instantly; your choice is remembered.
- **Cover accent** — the accent shifts slightly with the album cover, always
  staying inside the scheme's color family.
- **Extreme AMOLED (no glow)** — removes glows, shadows and frames.

## What it styles
Gradient progress bar, accent play/hover/pressed states, deep-accent selection,
now-playing row marker, glowing cover, full-screen lyrics and lyrics preview,
verified badge, menus, search, chips, scrollbar and the Inter font.

## Customize
- Colors: `color.ini` (and the `SCHEMES` list at the top of `theme.js` for the in-app menu).
- Details: `user.css`. The `--bm-*` tokens at the top derive from the active scheme.
- Default Spotify font: delete the `@import` line and the `font-family` rule in `user.css`.

## Known issues
Spotify changes its CSS class names often. If something isn't picked up, open an
issue with a screenshot or the element's HTML (`Ctrl+Shift+I` > inspect).

## Publishing to the Spicetify Marketplace
1. Push the contents of this folder to the ROOT of a public GitHub repository (`manifest.json` must be at the root) and add the `spicetify-themes` topic.
2. Tag a release (`git tag v1.0.0 && git push origin v1.0.0`) so the `include` URL resolves.
3. Add a `preview.png` (a real screenshot of the theme in Spotify).

## License
MIT
