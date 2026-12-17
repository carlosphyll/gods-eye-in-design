# Scoring a screen

A screen scores from 0 to 40: ten criteria, each worth 0 to 4, grouped under the three passes. Use the score to compare a screen before and after a change, or when someone asks how a screen holds up.

## From findings to a score

Each criterion's score follows from the findings filed against it, using the priority scale below. The findings decide; nothing else does.

| Score | Findings against the criterion |
|---|---|
| 4 | none, or P3 only |
| 3 | P2, but no P1 or P0 |
| 2 | one P1 |
| 1 | two or more P1 |
| 0 | a P0, or the thing the criterion asks for doesn't exist on the screen at all |

Rules that keep the score fair:

- The descriptions under each criterion are examples of what the levels look like. They don't override the table: one trait from a level-0 description doesn't send a criterion to 0. If a description makes you think a finding is missing or misjudged, file or re-rate that finding instead.
- File each defect once, under the criterion it belongs to most. One root cause (an oversized upsell, say) can be cited as context elsewhere, but it lowers one criterion only.
- When the screen can't show something (a static file has no loading or error state), mark that part n/a and say so. Don't score it as missing.

## Revenue

**1. Message and primary action.** The person can tell what the screen is for, and the action worth most to them and the business is the most visible thing on it. On a sales page this includes the headline: it says what the product is and who it's for, in plain words.
- 0: there is no main action, or something less important (a promotion, an upsell) is louder; on a sales page, the first screen doesn't say what the product is.
- 2: the main action is there but shares its visual weight with others, or drops below the first screen on a phone.
- 4: it is the single strongest element, visible without scrolling at every width, and its label says what will happen.
- On a settings screen, the main action is the state that needs attention (security off, a failed payment); when nothing needs attention, score how fast the person finds and changes a setting, and the absence of a filled button is fine.

**2. Grouping and scope.** Content is grouped by what it is and what it applies to.
- 0: settings for one item and for the whole account sit side by side with nothing to tell them apart; rarely used options crowd the common ones.
- 2: groups mostly make sense, but one mixes scopes or grows past six items.
- 4: each group has a title that names its scope and holds four to six items, the groups follow the screen's priorities, rarely used options sit in an advanced area or footer, and what the person has built up (history, saved work, settings) is in view.

**3. Numbers, feedback and offer timing.** Figures mean something, actions answer back, and selling happens at the right moment.
- 0: bare numbers with nothing to compare them to; clicks with no visible result; an upgrade pitch that dominates all the time, or urgency that isn't true.
- 2: some figures have context and the main actions confirm, but the offer looks the same at 5% usage and at 95%, or nobody designed the state for when the limit is reached.
- 4: every figure comes with a comparison, a translation into results or a next step; every action confirms; the offer gets prominent only near the limit; the limit-reached state exists; any scarcity or loss shown is real.

## Rhythm

**4. Spacing scale.** Spacing comes from one small set of values.
- 0: values like 10, 14 and 18 px scattered with no pattern.
- 2: a scale exists, but off-scale values keep appearing or the screen uses far more than five.
- 4: every computed gap, padding and margin is a multiple of 8 (4 and 12 only inside components), with three to five values in use; cards have equal padding on all sides; nested corners follow the outer radius minus the padding.

**5. Grouping by proximity.** Space alone shows what belongs together.
- 0: the same gap everywhere, so boxes and lines have to do the grouping; cards closer to each other than their own padding.
- 2: groups are visible, but in places the gap between groups is less than twice the gap inside them.
- 4: gaps between groups are two to three times the gaps inside them; cards sit farther apart than their padding; a heading is closer to its content than to what comes before it; on work screens, rows stay compact and the space goes between groups. With eyes half closed, the main element and the groups still read in order.

**6. Alignment and grid.** Edges line up and the layout follows one grid per size.
- 0: several competing left edges; side-by-side columns with different top lines; holes where blocks were pinned to grid rows.
- 2: one main margin with some elements off it, or mixed text alignment inside one block.
- 4: title, cards and buttons share one left edge; one gutter and one top line; where the layout has columns, 4, 8 and 12 on phone, tablet and desktop; one alignment per block, with centered text kept to short titles, the top of marketing pages and empty states; each column flows independently.

**7. Responsive behavior.** The layout is rethought for each size, not squeezed.
- 0: sideways scrolling or overlapping elements at 390 px.
- 2: fine at the standard widths, but something breaks in between or on very wide screens, or the tablet gets a stretched phone layout.
- 4: no sideways scrolling anywhere from 320 to 1920 px; the tablet has its own arrangement; breakpoints sit where content breaks; wide content has a maximum width; Tab order matches what is on screen at every size.

## Rigor

**8. Wayfinding and accessibility.** The person knows where they are and can see, reach and operate everything.
- 0: no title or current-location marker; the main task can't be done with a keyboard; widespread contrast failures.
- 2: location is clear, but some focus rings are missing or clipped, some text is under 4.5:1, or some phone targets are under 44 px.
- 4: page title, highlighted current item at every width and a matching tab title; skip link; visible, unclipped focus everywhere; the main task works with keyboard and screen reader; text at 4.5:1 (3:1 when large) and at least 11 px; targets at least 44 px (48 for primary buttons) with 8 px between them.

**9. Consistency and states.** Same things look and behave the same, and nothing is left undesigned.
- 0: one concept under several names or styles; most components show only their default look; errors give no explanation; destructive actions run without warning.
- 2: the main path is consistent but details drift; loading or error states are missing in places; errors say what went wrong but not what to do; confirm buttons say "OK".
- 4: one name per concept, one control type per kind of action, one destination per label; every interactive component has all its states; empty states explain the screen and offer a first step; errors explain the fix and keep what was typed; risky actions say what will happen and offer undo where possible.

**10. Finish without generated-page tells.** Color, depth, type and motion each do a job, and the screen looks like this product.
- 0: the screen is carried by effects (decorative gradients, glows, gradient text, labels over every heading); the accent color is spent on decoration; text sizes have no system.
- 2: the identity comes through, but several tells remain, the accent leaks into decoration, or depth and type sizes are uneven.
- 4: no tells except documented signatures; the accent appears only on the main action, selection, state and key data, near 60/30/10; dark surfaces get lighter as they rise and shadows are neutral; on work screens, type steps sit between 1.125 and 1.2; motion reports change and honors reduced motion. Put next to a competitor, it is clearly a different product.

## Bands

| Total | Band | What to do |
|---|---|---|
| 34 to 40 | Ready | Only polish left. |
| 26 to 33 | Solid | One focused pass on the lowest criteria. |
| 18 to 25 | Uneven | Several criteria need real work; fix P0 and P1 first. |
| 10 to 17 | Struggling | Problems in every pass; plan the work by pass, in order. |
| 0 to 9 | Broken | Fix the P0 findings first, then the P1. |

A low total alone doesn't call for a redesign. Recommend one only when the screen's concept is the problem (it is built around the wrong job, or its structure can't hold the content), and say why; otherwise refine, whatever the total.

If a criterion can't apply to the screen, mark it n/a with a one-line reason, and scale the total to 40: points earned × 40 ÷ (4 × criteria scored), rounded. Report the scaled total and the raw one. When two reviewers' totals average to a half point, report it as is and place it in the lower band.

## Priority

- **P0:** stops the person from finishing the task. An accessibility barrier that blocks the task for some people is P0, even if most people never hit it.
- **P1:** causes serious difficulty, or would make the person contact support.
- **P2:** annoying, but there is a workaround.
- **P3:** polish.

Spacing, alignment and finish problems rarely block a task, so rate them by how much of the screen they affect and how much they cost in reading and trust. A pattern that runs through the whole screen (no spacing scale anywhere, groups you can't tell apart, a page carried by generated-page tells, a headline that says nothing) is P1. A problem confined to one area is P2. A single stray value is P3.

## Process

1. **Collect evidence first.** Run `scripts/audit.js` at each width in `SKILL.md`, and again with menus, dialogs and toggled states open. Do the main task with the keyboard only. With a screen reader if you have one; otherwise inspect the accessibility tree (your browser tool's accessibility snapshot) for names, roles and states, and say which you used. Check touch at phone and tablet widths, and view the empty, loading and error states when the app has them.
2. **File findings.** Give each finding an ID (F1, F2 and so on), a priority, the criterion it belongs to, where it is, the measured value or observed fact, and the fix. One defect per finding.
3. **Score with citations.** Every score names the findings or measurements behind it. A score with no evidence doesn't count.
4. **One reviewer by default.** You score, and the report says it was a single reviewer.
5. **Two independent reviewers when it matters and you can start subagents** (skip this when the person or their setup rules subagents out): the person asks for a rigorous score, two versions are being compared, or your total sits within 2 points of a band boundary (for example 32 to 35 around the line between Solid and Ready). Start two subagents and give each the screen (URL or files), the audit reports you already collected and this rubric. Don't show either reviewer your findings or the other's work. If they share one browser, run them one after the other, not at the same time, so they don't resize each other's viewport. Each returns ten scores with evidence and a findings list. Then:
   - wherever their scores for a criterion differ by 2 or more, look again: compare both sets of evidence, measure the disputed point once more, and settle on one score with the deciding evidence;
   - report both reviewers' totals and the final total, which is their average after the disputed criteria are settled;
   - merge the two findings lists and drop duplicates.
6. **Report** the method (two reviewers or one), the final total and band, a table with each criterion's score, its evidence and the findings keeping it below 4, two or three things that work and why, the findings ordered by priority, and open items that belong to neighboring screens.
7. **Score again after fixes** with the same method, and compare criterion by criterion. If you used two reviewers, resume the same two rather than starting new ones.
