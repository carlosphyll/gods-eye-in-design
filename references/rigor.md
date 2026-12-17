# Rigor reference

Detail for Pass 3 in `SKILL.md`. Checks 1 to 11 match the checklist there, in the same order. Checks 12 to 18 cover the rest of what a finished screen needs: forms, errors, empty and loading states, unusual content, copy, motion and layout across sizes.

## Three kinds of screen

Decide what the screen is for before judging it. Judge the screen itself, not the company: the pricing page of a developer tool is a sales page, and the size chart of a clothing shop is a reading page.

| Kind | What the person wants | Examples |
|---|---|---|
| Work screen | to get something done, often daily | settings, billing, dashboards, tables, editors, admin |
| Sales page | to decide whether to act | landing, pricing, sign-up, product pages |
| Reading page | to understand or look something up | documentation, help articles, guides, changelogs, policies |

**Work screens** are judged by speed and predictability. People return to them often and learn them by habit, so controls should look and behave like the platform's own, each kind of action should have one look, and rows can be dense when the data needs it. Color is held back so the accent points only at the main action and at the current state. A fixed type scale with a ratio of 1.125 to 1.2 keeps many text roles distinct without noise. Motion confirms what happened and stays short. Editing in place or in a side panel usually beats a modal.

**Sales pages** are judged by whether a visitor understands the offer and acts. The first screen says what the product is, who it is for and what to do next, with the main action working right there rather than behind a link. Proof (a demo, real numbers, customer names) sits close to the claim it supports. Text over imagery stays readable, and the main action looks the same each time it appears. Personality is welcome here: bolder type, larger areas of brand color. If the page follows a generic template, note it, but restructuring it is a redesign.

**Reading pages** are judged by how quickly someone finds and understands the answer. A table of contents shows where the reader is, headings follow a strict hierarchy, and previous and next links continue the path. Body text at 16 px or more, 45 to 75 characters per line; monospace only for code. The brand belongs in the header and navigation; the text column stays plain.

**What ambition means.** On work screens and reading pages, ambition is exactness and economy: edges that line up, a real type scale, every state designed, nothing extra. On sales pages it is a recognizable point of view. In all three, a refinement works inside the identity the product already has.

## Refinement rules

What stays:

- the identity: typeface, brand color, signature elements, light or dark theme;
- behavior, routes and data;
- copy that states facts (ask before rewriting it or adding claims);
- anything outside the area the person asked about.

What can change:

- anything that fails a check in this file;
- generated-page tells that nothing in the project claims;
- hard-coded values that duplicate a token, and local copies of a shared component.

How to work:

- The project's own decisions (`DESIGN.md`, tokens, anything the person pinned) override this file.
- If the screen's concept is the problem, say so and recommend a redesign. Don't replace the look bit by bit inside a refinement.
- Fix problems where they come from. A wrong value used in six places is a token fix; a button styled differently on one screen is a shared-component fix.
- Work through findings by priority, P0 first, and finish every P0 and P1 before polishing.
- An empty audit report means none of the listed problems were found. It doesn't mean the hierarchy, copy or flow are good.

## Before code ships

- No open P0 or P1 findings.
- Text contrast at 4.5:1 (3:1 for large text), and 3:1 for controls, icons and focus rings.
- A visible, unclipped focus ring on everything interactive; the main task works with the keyboard alone.
- Touch targets meet the sizes in check 4 at phone width.
- Every interactive component has its states (check 11), and the screen has its empty, loading and error states (checks 13 and 14).
- No sideways scrolling from 320 px up; the layout holds at the widths listed in `SKILL.md`.
- Motion respects `prefers-reduced-motion`.
- No generated-page tells left except signatures.
- Copy reviewed for clarity (check 16).
- `scripts/audit.js` rerun on the changed screen, with every remaining finding fixed or explained.

## Checks

Use computed values in the browser (`getComputedStyle`, `getBoundingClientRect`) at the widths listed in `SKILL.md`. Screenshots are for spotting problems; numbers are for confirming them.

### 1. Where am I

- **Look for:** a page title on screen; the current item highlighted in every navigation, mobile bar included; a tab title naming the screen; a progress indicator in multi-step flows; one `h1` with headings in order; `nav` and `main` landmarks.
- **Measure:** `document.title`; the number of `h1` elements; whether the current navigation link has `aria-current="page"` and a cue that doesn't depend on color alone.
- **Threshold:** the tab title names this screen, not just the product; one `h1`; the current item is marked at every width.
- **Fix:** set the title per route (`Screen name · Product`); add `aria-current` and a second cue such as weight or an indicator; add missing landmarks.

### 2. Keyboard focus

- **Look for:** elements with no visible focus; rings cut off by a parent with `overflow: hidden` or `auto`; no skip link; a Tab order that jumps around the screen; focus escaping an open dialog or getting stuck; clickable `div` or `span` elements.
- **Measure:** Tab through the screen from the address bar. For each element, focus it in the console and read `outline-style`, `outline-width`, `outline-offset` and `box-shadow`; then check whether the ring extends past a parent whose `overflow` is not `visible`.
- **Threshold:** WCAG 2.4.7, focus visible on every interactive element; ring contrast at 3:1 against the background; a skip link reachable with the first Tab; no positive `tabindex`.
- **Fix:** style `:focus-visible`; when a parent clips, draw the ring inside (negative `outline-offset` or an inset `box-shadow`); use real `button` and `a` elements; dialogs take focus, keep it, close on Esc and hand it back.

### 3. Contrast and size

- **Look for:** light gray secondary text, placeholders, initials in avatars, counters and badges, text over photos, icon-only buttons, chart labels. Check light and dark themes and the hover and selected states, since the background changes.
- **Measure:** the computed text color against the first ancestor background with nonzero alpha (over images or semi-transparent layers, sample the rendered pixels); the computed `font-size` of every visible text element.
- **Threshold:** WCAG 1.4.3, 4.5:1 for normal text and 3:1 for large text (24 px, or 18.66 px bold); WCAG 1.4.11, 3:1 for icons, control borders and focus indicators; functional text at 11 px or larger; inputs at 16 px or larger on phones, because iOS Safari zooms the page when a smaller input gets focus.
- **Fix:** pick the next step on the existing color scale instead of a new value; replace stacked transparent layers with a solid color; add an overlay behind text on photos; whenever color carries meaning, add a word, icon or shape too (WCAG 1.4.1).

### 4. Touch

- **Look for:** small or crowded tap targets; a floating button or sticky bar hiding content at the end of the page; controls that only appear on hover; main actions at the top of a long phone screen; custom sliders or drag handles that don't respond to touch.
- **Measure:** at 390 px and at tablet width (about 820 px), the width and height of each interactive element's box and the distance to its neighbors; scroll to the bottom and check what fixed elements cover. Look for things that look clickable (a pointer cursor, a switch or checkbox drawn with a `span` or `div`) but aren't real controls: they fail the keyboard and screen readers entirely.
- **Threshold:** 44 px minimum, 48 px for primary buttons, 8 px between neighbors. For reference, WCAG 2.5.8 sets a floor of 24 by 24 CSS px, with exceptions for adequate spacing and for links inside sentences.
- **Fix:** extend the tappable area with padding or an invisible pseudo-element while keeping the visual small; add bottom padding equal to the floating element's height; make hover-revealed controls always visible on touch devices (`@media (hover: none)`); give custom drag controls `touch-action` and handle cancelled pointer events.

### 5. Consistency

- **Look for:** one thing called by two names; one label opening two different places; the same kind of action done with different controls; buttons of the same rank that differ in height, corner radius or weight; icons from more than one set; colors typed directly instead of taken from tokens; a switch row where a click outside the switch does something else.
- **Measure:** list the computed height, radius, font and padding of every button and input, grouped by rank; list every label with where it leads.
- **Threshold:** one value per property for each rank of control; one name per concept; one destination per label.
- **Fix:** move outliers to the shared component or token; choose the name the product uses most and apply it everywhere, page titles and confirmation messages included; in a switch row, only the switch changes the setting, and its label is linked with `for` or `aria-labelledby`.

### 6. Risks

- **Look for:** buttons that publish, delete, charge or overwrite with no preview of the result; confirm dialogs whose buttons say "OK" or "Yes"; no undo where one is possible; buttons that can be pressed again while the first request is still running.
- **Measure:** read the code path, or run the action in a test account. Never run it on a real account.
- **Threshold:** before the action, the screen states what will change and, for payments, the amount; after it, the screen says how to undo it or that it can't be undone.
- **Fix:** offer undo instead of a confirmation when the action can be reversed; when a confirmation is needed, put the verb on the button ("Delete 3 files", "Pay $20"); disable the button and show progress while the request runs.

### 7. Generated-page decoration

- **Look for:** the items under [Generated-page tells](#generated-page-tells).
- **Measure:** `scripts/audit.js` flags the ones it can detect in the page; the source searches at the end of this file find most others.
- **Threshold:** none left, except elements that pass the signature test.
- **Fix:** delete the effect; if emphasis is still needed, use size, weight or position.

### 8. Depth

- **Look for:** in a dark theme, raised elements darker than what is under them; shadows used where a lighter surface would do; colored glow; heavy blur behind panels for no reason; a dark theme produced by inverting the light one.
- **Measure:** the computed `background-color` of the page, cards, popovers and dialogs, compared by lightness; the offset, blur and color of each `box-shadow`.
- **Threshold:** in a dark theme, each of the four levels in `SKILL.md` (background, surface, raised, overlay) is lighter than the one below; shadows are neutral in color and offset downward.
- **Fix:** map each surface to one of the four levels; when a card must stand out, use the neutral layered shadow from `SKILL.md`; remove glows and decorative `backdrop-filter`. In a light theme the levels are separated by a 1 px border or a soft neutral shadow rather than by lightness.

### 9. Color in three roles

- **Look for:** the accent on decorative elements; inactive tabs or chips in strong color; several unrelated hues competing; success, warning and error colors that change meaning between screens; charts where every series is saturated.
- **Measure:** find each element whose computed `color`, `background-color` or `border-color` is the accent and write down its purpose; count the distinct hues in use.
- **Threshold:** roughly 60% background, 30% surfaces and structure, 10% accent, as in `SKILL.md`. Each use of the accent is a main action, a selection, a state or the one data point that matters. Status colors keep one meaning and always come with a label or icon.
- **Fix:** reassign stray hues to one of the three roles; make inactive states neutral; in charts, draw context in gray and color only the series or point the screen is about, and label series directly so color isn't the only key.

### 10. Typography

- **Look for:** two text sizes so close they look like a mistake; a group title the same size as the items under it; decorative typefaces in labels, buttons or tables; headings that scale with the viewport on a work screen; digits that shift width as values update; a single word stranded on the last line of a heading.
- **Measure:** collect the distinct computed font sizes, sort them and compute the ratio between each pair of neighbors; compare each group title with its items; check `font-variant-numeric` on tables, prices and counters; count characters per line in paragraphs.
- **Threshold:** on work screens, a ratio of 1.125 to 1.2 between neighboring sizes; group titles larger than their items; paragraphs between 45 and 75 characters per line.
- **Fix:** merge near-identical sizes into the scale; use fixed `rem` sizes on work screens; add `text-wrap: balance` to headings and `text-wrap: pretty` to paragraphs; add `font-variant-numeric: tabular-nums` to numbers that line up or change; give the same role the same style on every screen.

### 11. States

- **Look for:** each interactive component's default, hover, focus, active, disabled, loading and error states, plus selected and success where relevant; disabled controls with no explanation; menus or tooltips cut off by a parent's `overflow`.
- **Measure:** force `:hover`, `:focus-visible` and `:active` in devtools; add `disabled`; slow the network to see loading; block the request to see the error.
- **Threshold:** every state exists and looks different from the default; switching to loading doesn't change the component's size.
- **Fix:** add missing states in the shared component so every instance gets them; explain why a control is disabled near it; show menus, tooltips and dialogs above the page (`<dialog>`, the `popover` attribute or `position: fixed`) so no parent can clip them.

### 12. Forms

- **Look for:** placeholder text standing in for a label; labels not connected to their input; required fields marked in different ways; rules about format that only appear after a mistake; errors shown only at the top or only in red; fields cleared after a failed submit.
- **Measure:** for each input, check for a `<label for>`, a wrapping `<label>` or `aria-labelledby`; read `type`, `inputmode` and `autocomplete`; submit bad data and check `aria-invalid`, the message's `aria-describedby` link and where focus goes.
- **Threshold:** each field has a label that stays visible while typing (a placeholder disappears); each error is described in text next to its field (WCAG 3.3.1); nothing the person typed is lost.
- **Fix:** move format rules into hint text under the label; validate when the person leaves a field rather than on every keystroke; on submit, move focus to the first field with an error; set `type="email"`, `inputmode="numeric"` and the right `autocomplete` value so phones show the right keyboard and autofill works.

### 13. Errors

- **Look for:** generic messages such as "Something went wrong"; status codes shown to the person; no way to retry; one failed request emptying the whole screen; "access denied" with no reason.
- **Measure:** in devtools, go offline, slow the connection, and make requests fail with 400, 401, 403, 404, 429 and 500.
- **Threshold:** every error message says what happened and what the person can do next.
- **Fix:** keep the failure inside the component that failed, with a retry there. Invalid input goes back to the fields; an expired session goes to sign-in and back; missing permission says who can grant it; a missing item offers a way back; rate limits say when to retry; server failures link to support.

### 14. Empty and loading states

- **Look for:** a bare "No results"; the same empty message whatever the cause; a spinner replacing a whole page that had a known layout; progress bars that move on a timer; the page shifting when data arrives.
- **Measure:** view the screen with no data, with a search that matches nothing, with filters that hide everything and with an account that lacks access; slow the network and watch for content jumping.
- **Threshold:** each empty state names its cause and offers one next step; while loading, the layout already has its final shape.
- **Fix:** give each cause (nothing created yet, nothing matches, filters hide everything, no access, failed to load) its own message and action; use placeholder blocks shaped like the content; show progress only when the system knows it; reserve image space with `width` and `height` or `aspect-ratio`.

### 15. Unusual content

- **Look for:** a layout that only holds up with the sample data.
- **Measure:** replace values with a very long name, a one-letter name, an empty field, emoji, accented letters, Chinese or Japanese text, right-to-left text, very large numbers and a long list; zoom the browser to 200% (WCAG 1.4.4); apply the WCAG 1.4.12 text spacing (line height 1.5, paragraph spacing 2, letter spacing 0.12 and word spacing 0.16, each times the font size); reload in the middle of a multi-step flow; press submit several times quickly.
- **Threshold:** nothing overlaps or leaves its container; no sideways scrolling; shortened text can be read in full somewhere; the flow keeps its progress; only one request is sent.
- **Fix:** no fixed widths on anything holding text; `min-width: 0` on flex and grid children that contain text; shorten with `text-overflow: ellipsis` or `-webkit-line-clamp` and show the full value elsewhere, or wrap with `overflow-wrap: anywhere`; `Intl.NumberFormat` and `Intl.DateTimeFormat` for numbers, dates and currency; plurals through the i18n library; room for translations, which often run longer; logical properties such as `margin-inline-start` on `dir="rtl"` pages.

### 16. Copy in components

- **Look for:** buttons whose label doesn't say what happens ("Continue", "Submit", "Click here"); hint text that repeats the label; an introduction that repeats the heading; sentences glued together from fragments; icon-only buttons without an accessible name; links that read "here" or "more"; humor in error, payment or deletion messages.
- **Measure:** read the screen top to bottom as a newcomer would; in the devtools accessibility panel, compare each control's accessible name with its visible text (WCAG 2.5.3 requires the name to contain the visible label).
- **Threshold:** each button names its result, usually a verb and an object ("Save changes", "Download invoice"); each concept has one name; nothing is said twice.
- **Fix:** rewrite labels around the result; delete text that repeats something nearby; write complete sentences with placeholders for values so translation works; add `aria-label` to icon-only buttons; write link text that makes sense on its own. Check facts and legal wording with the person before changing them.

### 17. Motion and reduced motion

- **Look for:** animation that doesn't correspond to a change; elements that animate in on every page load of a work screen; animated `width`, `height`, `top`, `left` or `margin`; `transition: all`; loops that never stop; no `prefers-reduced-motion` rule, or a blanket rule that turns every transition off, feedback included.
- **Measure:** read computed `transition-property`, `transition-duration`, `animation-name`, `animation-duration` and `animation-iteration-count`; emulate reduced motion in devtools and repeat each interaction.
- **Threshold:** interface transitions short, about 100 to 300 ms, with large panels up to about 500 ms; closing no slower than opening; nothing flashes more than three times per second (WCAG 2.3.1); anything that moves by itself for more than five seconds can be paused (WCAG 2.2.2).
- **Fix:** animate `transform` and `opacity`; use an ease-out curve so movement settles; set `will-change` only around an animation, not permanently; under reduced motion, replace sliding and scaling with a fade or an instant change and keep the feedback; pause loops that are off screen.

### 18. Layout across sizes

- **Look for:** the desktop layout shrunk onto a phone; the phone layout stretched onto a tablet; text lines and tables running the full width of a large monitor; sideways scrolling; features missing on phones; content hidden behind a notch or home bar; a visual order that no longer matches the Tab order after the layout reflows.
- **Measure:** compare `document.documentElement.scrollWidth` with `clientWidth` at each width; resize slowly from 320 to 1920 px, or in steps of 40 to 80 px and on both sides of every media query, and note where things break; Tab through at phone width; emulate touch input.
- **Threshold:** WCAG 1.4.10, no sideways scrolling at 320 CSS px; the same features at every size; Tab order follows the visual order.
- **Fix:** breakpoints where the content breaks, not at device widths; container queries for components placed in containers of different widths; `max-width` on reading and table areas; on phones, wide tables scroll inside a labeled container or become cards; `env(safe-area-inset-*)` padding with `viewport-fit=cover`. A resized desktop browser shows layout problems, not touch problems, so say how each part was tested.

## Generated-page tells

Signs that a page came from defaults rather than decisions. Remove them unless the project claims them.

From the checklist in `SKILL.md`:

- violet or purple-to-blue gradients used as decoration;
- colored glow around elements on a dark background;
- pulsing dots that don't show anything live;
- icons in assorted colors that carry no meaning;
- all-caps labels;
- one word of the headline set in a different color;
- arrows typed into button text ("Get started →").

Other common ones:

- gradient-filled text;
- frosted-glass panels where a plain surface would do;
- a small label above every heading that repeats or teases it;
- "01, 02, 03" numbering on sections that have no sequence;
- rows of identical cards, each with an icon, a title and one sentence, used as the main structure; cards nested inside cards;
- a thick colored stripe down the left edge of cards or callouts;
- emoji used as interface icons, or icons drawn from several sets;
- the same fade-in on every section, and springy, overshooting easing on ordinary controls.

### Signature or tell

Something that looks like a tell may be the brand. Decide in this order:

1. If the project documents its signature elements (`DESIGN.md`, a brand guide, notes from the person), follow that.
2. If the person asked to keep it, keep it.
3. Otherwise, it is a signature when it appears across the product's screens and marketing, is defined in the tokens or brand guide, and has a job (identifying the brand, marking state, pointing at the main action). It is a tell when it would look the same on a competitor's site and has no job.

Being everywhere proves nothing, since generated pages repeat their tells. When unsure, keep the element, list it as an open question and ask.

## Measurement

### In the page

The skill's `scripts/audit.js` collects measurements in the open page: spacing values, contrast, target sizes, font sizes, focus clipping and generated-page tells. Run it at each width in `SKILL.md`, and again with menus open and in empty and error states. Say which widths and states were covered, and confirm each finding by looking at the element before acting on it. For a page behind a sign-in, use the browser where the person is already signed in, and only read.

### In the source

Searches with ripgrep (`rg`). Each hit needs a look in context. Replace `src` with the project's source folders.

```sh
# Focus outline removed (look for a :focus-visible replacement nearby)
rg -n "outline:\s*(none|0)\b|\boutline-none\b" src
# All-caps text and wide letter spacing
rg -n "text-transform:\s*uppercase|\buppercase\b" src
rg -n "letter-spacing:\s*0?\.[1-9]\d*em|\btracking-(wide|wider|widest)\b" src
# Pulse animations and infinite loops (loading placeholders are a fair use)
rg -n "@keyframes\s+\w*pulse|\banimate-(pulse|ping)\b|animation[^;]*\binfinite\b" src
# Gradient text, and gradients to check for decorative violet
rg -n "background-clip:\s*text|\bbg-clip-text\b" src
rg -n "(linear|radial|conic)-gradient\(|\bfrom-(purple|violet|indigo|fuchsia)-" src
# Glow: shadows with no offset, and colored shadow utilities
rg -n "box-shadow:\s*0(px)?\s+0(px)?\s+[1-9]|\bshadow-(purple|violet|indigo|fuchsia|pink|blue)-\d" src
# Frosted glass
rg -n "backdrop-filter:\s*blur|\bbackdrop-blur" src
# Thick stripe on one side
rg -n "border-left:\s*[2-9]px|border-inline-start:\s*[2-9]px|\bborder-l-[2-8]\b" src
# Arrows in text, and emoji in markup
rg -n "→|&rarr;|&#8594;|›|»" src
rg -n "[\x{1F300}-\x{1FAFF}\x{2600}-\x{27BF}]" src
rg -n -i "&#x(1F[0-9A-F]{3}|2[67][0-9A-F]{2});|&#(12[0-9]{4}|9[7-9][0-9]{2});" src
# Text smaller than 11 px
rg -n "font-size:\s*([0-9]|10)(\.\d+)?px|\btext-\[([0-9]|10)px\]" src
# Colors typed directly (exclude the token file)
rg -n "#[0-9a-fA-F]{3,8}\b|rgba?\(" src --glob '!**/tokens*'
# Transitions on everything or on layout properties
rg -n "transition:[^;]*\b(all|width|height|top|left|margin)\b" src
# Easing to check for overshoot
rg -n "cubic-bezier\(|\bbounce\b|\belastic\b" src
# Reduced motion handled at all, and blanket resets
rg -n "prefers-reduced-motion" src
rg -n "0\.01ms|0\.001s" src
```

In a `cubic-bezier()`, a second or fourth value above 1 or below 0 makes the motion overshoot and spring back.
