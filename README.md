<div align="center">

<h1>God's Eye in Design</h1>

<p>Point your agent at a screen you already have.<br>It measures what's wrong, scores it from 0 to 40 and fixes it in three passes: revenue, rhythm and rigor.</p>

[![Agent Skill](https://img.shields.io/badge/Agent-Skill-5b4ee6)](SKILL.md)
[![Runs in Claude Code](https://img.shields.io/badge/runs_in-Claude_Code-d97757)](#install)
[![License: MIT](https://img.shields.io/github/license/carlosphyll/gods-eye-in-design)](LICENSE)
[![Principles: 67](https://img.shields.io/badge/principles-67-2ea44f)](references/revenue.md)
[![Audit checks: 54](https://img.shields.io/badge/audit_checks-54-2ea44f)](#the-audit-script)
[![Last commit](https://img.shields.io/github/last-commit/carlosphyll/gods-eye-in-design)](https://github.com/carlosphyll/gods-eye-in-design/commits/main)
[![Sponsor](https://img.shields.io/badge/Sponsor-db61a2?logo=githubsponsors&logoColor=white)](https://github.com/sponsors/carlosphyll)

<p>
<a href="#install">Install</a> ·
<a href="#what-it-delivers">What it delivers</a> ·
<a href="#the-audit-script">Audit script</a> ·
<a href="#whats-inside">What's inside</a> ·
<a href="https://github.com/sponsors/carlosphyll">Sponsor</a>
</p>

<img src=".github/before-after.png" width="100%" alt="Before and after on a settings screen: 158 problems flagged by the audit before, 2 after one pass of the skill. Contrast failures 22 to 0, off-grid spacing 85 to 0, controls the keyboard can't reach 9 to 0, signs of a generated page 8 to 0.">

<p>If the skill saves you time, <a href="https://github.com/carlosphyll/gods-eye-in-design/stargazers">star the repo</a> so more people can find it.</p>

</div>

## How it works

Everything the skill needs is in this folder, including a script that measures the live page. It works in three passes, always in the same order:

| Pass | Question |
|---|---|
| Revenue | What should this screen lead the person to do, and is that in the foreground? |
| Rhythm | Does the spacing show what belongs to what, with the right breathing room for this kind of screen? |
| Rigor | Does the person know where they are, and can they see, reach and understand everything, with none of the decoration of a generated page? |

Revenue decides what goes on the screen and in what order. Rhythm arranges it in space. Rigor checks the result and has the final word on accessibility and consistency. Spacing fixed before the revenue pass gets redone when the structure changes, which is why the order is fixed.

The skill refines. Your colors, typeface and signature elements stay, and only what fails a check is removed. It is not meant for creating a new visual identity from scratch.

Written for Claude Code. Agents that support the Agent Skills format (`SKILL.md`) can use it too.

## What it delivers

Depending on what you ask for:

- A diagnosis, with changes grouped under Revenue, Rhythm and Rigor. Each one shows the current state with a measurement or fact, the change, the principle or rule behind it and a priority from P0 (the person can't finish the task) to P3 (polish). It closes with what already works, open items on neighboring screens and a proposed layout for desktop and mobile.
- A before-and-after sketch: an HTML page with desktop and mobile views and numbered changes, built from [`assets/before-after-sketch.html`](assets/before-after-sketch.html).
- Code, with the changes applied in order (structure, spacing, checks) and the page measured again afterwards.
- A score from 0 to 40, with the evidence for each of the ten criteria. The findings decide the score, so a sound screen with fixable problems isn't sent to the bottom band.

## The audit script

[`scripts/audit.js`](scripts/audit.js) runs inside the page and returns a JSON report. It is read-only: it never clicks, types, focuses or scrolls, so the agent can run it on a page where you are signed in. The agent sends it once per page load; every other width costs one short call (`window.__godsEye.run({ brief: true })`). It reports:

- rhythm: spacing values off the grid, too many spacing values, cards closer together than their own padding, uneven card padding, cards stretched to a neighbor's height, buttons that don't line up across a row of cards, nested radii that aren't concentric, blocks a few pixels off the main margin, text squeezed into narrow columns, centered paragraphs, overly long lines and content cut off at either edge of the viewport;
- rigor: text contrast (including colors written in `oklch()` and other modern formats), field borders under 3:1, text under 11 px, text sizes too close to tell apart, touch targets that are too small or too close together on phones and tablets (with the WCAG spacing exception on desktop), phone fields that make iOS zoom in, things that look clickable but aren't real controls (switches drawn with a `span`, rows with a pointer cursor), buttons and fields with no accessible name, the same label on different actions, links to `#`, buttons in a different typeface from the page, missing hover styles, images with no alt text, focus rings at risk of being clipped, stylesheets that remove the focus outline, animations with no reduced-motion alternative, and wayfinding gaps (a page title that doesn't name the page, no h1, no skip link, no `main` or `nav` landmark, a menu that disappears on phones with nothing to open it, an unmarked or hidden current menu item);
- generated-page tells: gradient text, colored glows, pulsing dots, decorative and violet gradients, all-caps labels, colored words in headlines, emoji used as icons, "01, 02, 03" numbering, arrows and emoji in buttons, and several accent colors competing;
- raw data: the spacing values in use, the type scale and its ratios, the surface colors of the first screen and the actions visible without scrolling, loudest first.

It was checked against test pages with planted problems (it catches them) and against clean pages (it stays quiet). You can also run it yourself: paste the file into the DevTools console of any page.

## Install

In Claude Code (2.1.275 or later), one line:

```
/plugin install gods-eye-in-design --marketplace carlosphyll/gods-eye-in-design
```

On an older Claude Code, add the marketplace first:

```
/plugin marketplace add carlosphyll/gods-eye-in-design
/plugin install gods-eye-in-design@gods-eye-in-design
```

Or clone it straight into your skills folder (works with any agent that reads `SKILL.md`):

```bash
git clone https://github.com/carlosphyll/gods-eye-in-design.git ~/.claude/skills/gods-eye-in-design
```

Then ask your agent to review or improve a screen: "review the settings page", "make this checkout clearer", "score the billing screen", "sketch a before and after of the onboarding". The skill triggers from its description.

## What's inside

| File | What it holds |
|---|---|
| [`SKILL.md`](SKILL.md) | The routine: before you start, the three passes, conflict rules and deliverables |
| [`references/revenue.md`](references/revenue.md) | 67 named principles for conversion and retention, organized by screen type, plus the deceptive patterns to never use |
| [`references/rhythm.md`](references/rhythm.md) | Spacing scale, proximity, dense vs marketing measures, alignment and the responsive grid |
| [`references/rigor.md`](references/rigor.md) | Screen modes, refinement rules, accessibility and finish checks, generated-page tells, search patterns for source code |
| [`references/copy.md`](references/copy.md) | Rules for the words on the screen |
| [`references/critique.md`](references/critique.md) | The 0 to 40 scoring rubric and the priority scale |
| [`references/project-notes-template.md`](references/project-notes-template.md) | A template for your product's design notes |
| [`scripts/audit.js`](scripts/audit.js) | Read-only measurement of a rendered page |
| [`assets/before-after-sketch.html`](assets/before-after-sketch.html) | Template for before-and-after sketches |

## Your project's notes

The skill starts by reading the project's own context: `DESIGN.md`, `PRODUCT.md`, theme tokens and components. It works better with a short design notes file that lists what must survive a refinement (the signature elements, the surfaces, the tokens) and the known issues per page. [`references/project-notes-template.md`](references/project-notes-template.md) is a template for one. Keep it in your repository, for example as `docs/design-notes.md`.

## Sponsors

Sponsors keep the skill free and maintained. [Become a sponsor](https://github.com/sponsors/carlosphyll) to see your name or your company's logo here.

## License

[MIT](LICENSE). Use it, change it and ship it in your own projects.

## Author

Made by Carlos Phyll ([GitHub](https://github.com/carlosphyll) · [Instagram](https://instagram.com/carlosphyll)). If the skill helped you, a star on the repository helps other people find it, and [sponsoring](https://github.com/sponsors/carlosphyll) keeps it free and maintained.
