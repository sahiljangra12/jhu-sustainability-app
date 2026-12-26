# Design system

The look lives in `css/look.css`, loaded last. Change its tokens and every page follows, student-life pages included. `js/feel.js` holds the interactions.

**Idea.** Black, neutral surfaces, photos from edge to edge. White main buttons. Colour only where it means something. Dark is the default; people can pick light or automatic in Settings.

| Token | Use |
|---|---|
| `--bg`, `--s1`, `--s2` | Page, card, item inside a card |
| `--tx`, `--tx2`, `--tx3` | Text, from strong to quiet |
| `--fg`, `--onfg` | Main buttons: white on dark, black on light |
| `--green` | Growth, savings, live |
| `--blue`, `--amber`, `--red` | Links and student life, caution, danger |
| `--glass` | Bars and controls that float over content |

**Type.** Apple's system font on Apple devices, Inter (bundled) elsewhere.
**Titles.** Large at the top of a page. They fold into the bar as you scroll, and shrink if they would be cut.
**Cards.** No borders, no gradients, no shadows.
**Icons.** One colour, thin lines. Red only for safety and health.
**Layout.** Under 761 px: a floating bar with five tabs. From 761 px: a sidebar.
**Touch.** Main controls are 44 px high or more.
**Motion.** It answers a touch: thumbs slide, buttons press in, titles fold. All of it stops with "reduce motion".

## Homewood in 3D

`js/campus3d.js` is a small WebGL renderer with no library. It loads only when it is about to be seen.

- Outlines: OpenStreetMap, 59 Homewood buildings, refreshed daily.
- Heights: **estimated** from the kind and size of building. The app says so. Do not measure from them.
- Light and shadows: the sun's real position over Homewood for the chosen minute, checked against a second formula to within 0.3 degrees.
- Controls: drag, pinch, arrow keys, plus and minus, a time slider, full screen.
- No WebGL: a sentence points to the map and the building list.
