# Design system

Tokens are in `css/theme.css`. Change them there and every page follows, student-life pages included.

| Token | Use |
|---|---|
| `--green` | Main action and progress |
| `--blue`, `--amber`, `--red` | Travel and information, caution, danger |
| `--tx`, `--tx2`, `--tx3` | Text, from strong to quiet |
| `--s1`, `--s2` | Surfaces |
| `--w`, `--k` | Overlay base colors. They flip between themes |
| `--r1` to `--r3` | Corner sizes |

**Type.** Inter, bundled. Body text is 15 px or larger on phones.
**Layout.** Under 1100 px: five tabs at the bottom. From 1100 px: a sidebar with five workspaces.
**Touch.** Main controls are 44 px high. Nothing is under 24 px, apart from map pins that touch each other, where the list below the map does the same job.
**Motion.** Short and small. All of it stops with "reduce motion".
**Labels.** Every figure is marked as live, estimated, self-reported, university-reported or unavailable.
**Words.** Short sentences, no blame, no guilt.
