# Project notes template

Copy this file into the project you're working on (for example as `docs/design-notes.md`) and fill it in the first time you run the skill there. On later runs, read it before measuring anything. It keeps a refinement from erasing what makes the product recognizable, and it saves you from rediscovering the same issues.

Write down the date and the page you measured. Values drift, so check the code before you rely on them.

```markdown
# <Product>: what to preserve and what is already known

Measured on <YYYY-MM-DD> on <page or route>, in the <light/dark> theme.

## Identity to preserve

- Typeface: <family, where it's used>
- Colors: background <#hex>, surface <#hex>, text <#hex>, secondary text <#hex> (<contrast>:1 on the surface), accent <#hex> (what it's used for)
- Signature elements: <the one or two things a user would recognize as the brand>
- Theme: <light, dark or both; which is the default>
- Language and locale: <language, currency, local payment methods>
- Structure: <desktop navigation, mobile navigation, side margin, how creation flows open on mobile>
- Copy patterns worth keeping: <for example, a short concrete subtitle under each list row>

## Signature or decoration

| Stays (it's the brand) | Goes (it only decorates) |
|---|---|
| <element> | <element> |

## Surfaces

| Step | Color | Where it appears |
|---|---|---|
| Background | <#hex> | page background |
| Surface | <#hex> | cards and list groups |
| Raised | <#hex> | active menu item, areas inside cards |
| Overlay | <#hex or "to be defined"> | menus, dialogs and sheets on top of the app |

## Numbers and limits

- How usage is counted: <unit and its equivalents in results, e.g. 1 export = 4 credits>
- Plans and their limits: <plan, allowance, price>
- "Close to the limit" threshold: <value, or "not defined yet: propose one and mark it as an open item">

## Code and tokens

- Repository and where the theme lives: <path>
- Spacing tokens: <names and steps>
- Type tokens: <names and sizes>
- Radii: <values>
- Known deviations: <modules that don't use the tokens, and their values>

## Known issues

### <route>
- Score: <x/40 and date>
- <issue, with the measurement>

### To confirm in the code
- <open question that decides a layout choice>
```

Keep it factual: measurements, names as they appear on screen, decisions and their reasons. Leave out anything you haven't checked.
