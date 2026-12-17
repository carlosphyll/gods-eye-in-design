---
name: gods-eye-in-design
description: >-
  Review, score (0 to 40) and improve existing pages and screens: conversion and retention,
  spacing and layout, accessibility and finish. For UI audits, critiques, refactors and
  before-and-after sketches of landing pages, checkout, onboarding, settings, billing and
  dashboards. Keeps the product's identity.
---

# God's Eye in Design: revenue, rhythm and rigor

This skill is one routine for working on a screen that already exists. Each pass has a question and a reference file in this skill:

| Pass | Question | Reference |
|---|---|---|
| Revenue | What should this screen lead the person to do, and is that in the foreground? | [references/revenue.md](references/revenue.md) |
| Rhythm | Does the spacing show what belongs to what, with the right breathing room for this kind of screen? | [references/rhythm.md](references/rhythm.md) |
| Rigor | Does the person know where they are, and can they see, reach and understand everything, with none of the decoration of a generated page? | [references/rigor.md](references/rigor.md) |

The order matters. Revenue decides what goes on the screen and in what order. Rhythm arranges it in space. Rigor checks the result and has the final word on accessibility and consistency. Fixing the spacing before the revenue pass is wasted work, because the structure is still going to change.

The result is a refinement. The product's identity (colors, typeface, signature elements) stays, and only what fails a check goes.

## Before you start

1. Read the project context: `DESIGN.md`, `PRODUCT.md`, the theme tokens, the existing components and the project's design notes if it has them (for example `docs/design-notes.md`). If it has none and the person will keep working on this product, start one from [references/project-notes-template.md](references/project-notes-template.md) and fill it in as you measure. Skip it for a one-off review.
2. Classify the screen. The mode is work, sales or reading ([references/rigor.md](references/rigor.md) explains each). For spacing, the screen is either a dense app screen or a marketing page ([references/rhythm.md](references/rhythm.md)). Settings, billing and dashboards are dense work screens.
3. Measure the real screen when it exists. Open the page in the browser and run [scripts/audit.js](scripts/audit.js) (how to run it is below), or read the computed values yourself (`getComputedStyle`, `getBoundingClientRect`) instead of estimating from a screenshot. Measure at four widths: 390 px (phone), about 820 px (tablet), between 1280 and 1440 px, and 1600 px or wider. Then look for breaks between those widths: drag the window from 320 to 1920 px, or, if you can't drag, resize in steps (320, 360, 480, 600, 768, 1024, 1280, 1920) and on both sides of every media query in the CSS. Some problems only show up between the fixed widths or on wide screens. On a page behind a login, use the browser where the person is already signed in and only read: don't click anything that changes the account (purchase, plan, toggles, cancellation, sign out). The audit script never clicks, types or focuses anything.
4. Note what already works. That is a result too, because it says what not to touch.

### Running the audit script

Send the content of `scripts/audit.js` as the expression of your browser tool's JavaScript action, once per page load; if the tool expects a function, send `() => <file content>`. In a DevTools console, paste it as is. The first run returns the full report. For each other width, resize the viewport and call `window.__godsEye.run({ brief: true })`, which returns the summary and three examples per finding without sending the file again. Send the file again only after the page reloads (for example after you edit it). If your browser can load local files, a `<script src>` pointing at the file works too.

Run it again with menus, dialogs and toggled states open and, when the app has them, in empty and error states: some problems only exist there.

The report lists findings by pass, each with a count and examples (selector, measured value, threshold), plus raw data: spacing values in use, type sizes and their ratios, the first screen's surface colors and accent hues, the actions visible without scrolling (the loudest first) and the wayfinding facts (title, h1, skip link, landmarks, active menu item). The script flags spacing off the 4 px grid. Values on the 4 grid but not on the 8 grid (12, 20, 28) are listed under `halfSteps`: fine inside components, a smell in structural spacing such as card padding and the gaps between cards and groups. Treat findings as leads and confirm each one on screen before reporting it: the script can't see text over images or overlapping layers, and a tell like an all-caps label may be part of the brand. It also can't judge hierarchy, copy or flow, so an empty report doesn't mean the screen is good.

## Pass 1: Revenue

Open [references/revenue.md](references/revenue.md) and read the sections its "Pick by screen" table lists for this screen. Then answer in writing and cite the principle by name. Each question has a reading for screens inside a product and one for sales pages (landing, pricing, sign-up):

1. What is the highest-value action on this screen, for the person and for the business? Is it the most visible one? If something else is more visible, swap them. On a settings screen, the highest-value action is usually a state that needs attention (security turned off, a failed payment, unused seats); if nothing needs attention, the job is finding and changing settings fast, and no filled button is fine. On a sales page: in five seconds, can a visitor tell what this is, who it's for and what to do next, with one primary call to action?
2. What is mixed together that should be separate? Different scopes, such as what applies to one workspace and what applies to the whole account, call for separate blocks with the scope written out. On a sales page: does each section make one point, in the order a visitor's questions come up?
3. Does every number and claim mean something? Give a number a comparison, an equivalent in results (credits shown as the exports they buy) or the next step beside it (75% next to "Finish setup"). On a sales page: specific, checkable claims instead of buzzwords.
4. Does the offer show up at the right moment? Inside the product, the purchase or upgrade offer gets prominence when the person is approaching the limit; the rest of the time, it carries the same weight as managing the plan. Also design the state for when the limit is reached. If the product doesn't yet define what "close to the limit" means, propose a value and mark it as an open item. On a sales page: the price, the billing period and what lowers the risk (trial terms, refunds) sit next to the main action, after the value and the proof.
5. Is what the person has built visible? History, projects, saved templates and settings they tuned keep customers around. Show loss only with true facts. On a sales page: is there real proof (named customers, specific results, the product itself) next to the claims it supports?
6. Whatever few people use moves out of the way, into a footer of links or an advanced section, without being deleted.

In the diagnosis, answer all six questions. For the ones that need no change, one line saying it's right and why is enough. If a question truly doesn't fit the screen, say so in one line.

If the pass flags something on neighboring screens (billing, cancellation), log it as a separate open item instead of mixing it into the current screen.

## Pass 2: Rhythm

Open [references/rhythm.md](references/rhythm.md) and apply it to the structure that came out of pass 1:

- A scale of 8 (8, 16, 24, 32), with 4 and 12 only for small details inside a component. Use 3 to 5 different values on the screen; values like 10, 14 and 18 px snap to their neighbor on the scale.
- Between groups, at least twice the spacing inside the group, preferably three times (8 inside, 24 between). Between cards, more space than the padding inside them.
- Cards get the same padding on all four sides. List rows, buttons and badges can have more space on the sides.
- One side margin only: title, cards and buttons start on the same vertical line (on mobile, 16 px on work screens and 24 on marketing).
- One gutter between columns and one shared top line.
- One grid for each screen size: when the layout has columns, 4 on mobile, 8 on tablet and 12 on desktop. The tablet gets its own layout (list and detail side by side, for example) instead of a stretched phone layout or a squeezed desktop one. Breakpoints go where the content breaks, not at a device's width.
- Each column flows on its own, with no block pinned to a grid row and a gap left below it.
- One alignment axis per block. Centered text only for short titles, the top of a marketing page and empty states.
- `gap` on the container, instead of margins on each item.
- Breathing room sized to the type of screen. On a work screen, more air between groups than inside them, without inflating the rows. Adding space everywhere only pushes the primary button below the first screen: check that it stays visible without scrolling.
- Concentric radius: inside a rounded element, the inner radius is the outer one minus the padding between them (a card with a radius of 24 and padding of 16 calls for 8 inside). When the padding is as large as the outer radius or larger, the curves no longer nest: keep the inner radius at or below the outer one.

For organization, the order of the groups follows the priority from pass 1. Each group has a title that states its scope and 4 to 6 items at most; beyond that, split it.

## Pass 3: Rigor

Open [references/rigor.md](references/rigor.md). Check and fix:

- **Where am I.** Visible page title, active item in the menu (including the mobile bar) and a document `<title>` with the screen's name.
- **Keyboard focus.** A visible ring that isn't clipped by `overflow: hidden` (use an inset ring). A "Skip to content" link on the first Tab.
- **Contrast and size.** Text at a contrast of 4.5:1 or higher, including avatar initials and counters. Functional text at 11 px or larger.
- **Touch.** On touch screens (phones and tablets), targets of at least 44 px, 48 px on primary buttons and 8 px between neighboring targets. Floating buttons don't cover content or controls. Anything that looks clickable is a real button, link or form control, reachable with the keyboard.
- **Consistency.** One name per thing, the same destination for the same label and the same type of control for the same type of action. On a switch row, only the switch toggles.
- **Risks.** An action that publishes, deletes, charges or replaces says beforehand what will happen and shows how to undo it.
- **Generated-page decoration.** Remove decorative violet gradients, colored glow on dark backgrounds, pulsing dots, colored icons with no meaning, all-caps labels, a colored word in the headline and arrows in button text. Keep what is characteristic of the product. When you can't tell signature from decoration, follow the project's list (in its design notes); with no list, keep what the person would recognize as the brand and remove what only decorates.
- **Depth.** In a dark theme, the closer the surface, the lighter it is: use four steps (background, surface, raised and overlay, for menus and dialogs on top) and keep shadow in a secondary role. When a card needs to lift off the background, combine three colorless layers: a wide, soft shadow (for example, `0 24px 48px -12px` in black at 45%), a short, tight one (`0 2px 4px` in black at 60%) and a 1 px highlight on the top edge (`inset 0 1px 0` in white at 8%). In a light theme, separate surfaces with a 1 px border or a soft neutral shadow. Colored glow stays out in both.
- **Color in three roles.** About 60% of the screen in the dominant neutral surface (the page background or the cards, whichever covers more), 30% in the secondary surfaces and structure, and 10% in the accent color. The accent goes only on the primary action, the selection, the state and the data point that matters; in a chart, context goes gray and only the point that matters gets color. Several competing colors get folded into these three roles.
- **Typography.** On a work screen, a type scale with a ratio of 1.125 to 1.2. A group's title is larger than the items it names.
- **States.** Every interactive component has default, hover, focus, active, disabled, loading and error states.

To measure, use the audit report from the start. For source files (or a page you can't open), use the search patterns in [references/rigor.md](references/rigor.md). For a score from 0 to 40, follow [references/critique.md](references/critique.md).

## Conflict rules

1. The request and the project come first: tokens, `DESIGN.md` and the existing identity.
2. Revenue decides what appears and in what order. Rhythm decides the spacing. Rigor has a veto on accessibility and consistency.
3. On a work screen, density inside the groups and breathing room between them. Don't apply landing page measurements to a settings screen.
4. Purchase only gets prominence near the limit. The rest of the time, it has the same weight as managing the plan.
5. Urgency and loss only with true data. Leaving and canceling stay easy.
6. In a refinement, don't change the typeface, the brand color or the signature elements. Remove only what fails a check.
7. Words on the screen follow [references/copy.md](references/copy.md): the button says what it does, each thing has a single name, and the language is plain.

## Delivery

Depending on the request:

- **Diagnosis.** Changes grouped under Revenue, Rhythm and Rigor. For each one: how it is today (with the measurement or the fact), the change, the source (a revenue principle by name, a rhythm rule or a rigor check) and the priority. Use this scale: P0 stops the person from finishing the task; P1 causes serious difficulty or would make the person contact support; P2 is annoying but has a workaround; P3 is polish. Group small findings of the same kind into one row (all off-grid spacing, for example) so the list stays readable. Close with what already works, the open items on neighboring screens and a proposed layout for desktop and mobile (and tablet when its structure differs), with the order of the blocks, the new copy and the measurements.
- **Sketch.** Before and after, on desktop and mobile, with the changes numbered on the screen and listed beside it. Include tablet when the structure changes there. Start from the template [assets/before-after-sketch.html](assets/before-after-sketch.html). Mark anything illustrative with * and replace personal data, such as email addresses, with examples.
- **Code.** Apply the changes in order (structure, spacing, checks), run the audit script again on the changed screen and say what passed and what is still open.
- **Score.** When asked for one, a score from 0 to 40 following [references/critique.md](references/critique.md), with the evidence for each criterion.

## Files in this skill

| File | What it holds |
|---|---|
| [references/revenue.md](references/revenue.md) | Revenue principles by screen type, with their names |
| [references/rhythm.md](references/rhythm.md) | Spacing scale, proximity, dense vs marketing measures, alignment, responsive grid |
| [references/rigor.md](references/rigor.md) | Screen modes, refinement rules, accessibility and finish checks, generated-page tells, source search patterns |
| [references/copy.md](references/copy.md) | Rules for the words on the screen |
| [references/critique.md](references/critique.md) | The 0 to 40 scoring rubric and the priority scale |
| [references/project-notes-template.md](references/project-notes-template.md) | Template for a project's design notes |
| [scripts/audit.js](scripts/audit.js) | Read-only measurement of a rendered page |
| [assets/before-after-sketch.html](assets/before-after-sketch.html) | Template for before-and-after sketches |
