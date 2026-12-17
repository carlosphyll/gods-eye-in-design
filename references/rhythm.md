# Rhythm: spacing, grouping and alignment

Rhythm gives a layout a predictable beat: a few spacing values repeated across the whole screen, groups that read as groups and one clear alignment axis. Spacing that varies for no reason makes a screen look improvised and harder to read, even to someone who has never measured a pixel.

The numbers below are the default. Leave them when there is a reason, and write the reason down in a code comment or in your answer. An off-scale value with no explanation counts as a mistake; with an explanation, it counts as a decision.

## The project comes first

If the project already has a spacing scale (design tokens, Tailwind's `theme.spacing`, CSS variables), use it. This file fills in what the project doesn't define and points out where the project strays from its own scale.

## An 8 px scale with 4 px half steps

Values for padding, margin and gap:

| px | rem | Tailwind |
|---|---|---|
| 4 | 0.25rem | 1 |
| 8 | 0.5rem | 2 |
| 12 | 0.75rem | 3 |
| 16 | 1rem | 4 |
| 20 | 1.25rem | 5 |
| 24 | 1.5rem | 6 |
| 32 | 2rem | 8 |
| 40 | 2.5rem | 10 |
| 48 | 3rem | 12 |
| 64 | 4rem | 16 |
| 80 | 5rem | 20 |
| 96 | 6rem | 24 |
| 128 | 8rem | 32 |

- Use multiples of 8 (8, 16, 24, 32, 48...) for the space that organizes the screen: card padding, the distance between items, between groups and between sections. The half steps (4, 12 and 20) are for small details inside a component, like the space between an icon and its text or the padding of a badge.
- Use few values on the same screen: 3 to 5 different ones, such as 8, 16 and 24. Every new value is one more distance the person has to interpret. A screen with 15 different values looks messy even when all of them are on the scale.
- Values like 6, 10, 14 or 18 px usually come from nudging by eye. Round them to the neighbor on the scale that keeps the intent: 10 becomes 8, 14 becomes 16, 18 becomes 16 or 24.
- Thin borders and lines of 1 or 2 px, the focus ring offset and the optical adjustment of an icon (1 or 2 px) may stay off the scale. An optical adjustment gets a comment saying what it corrects.
- Component heights (buttons, rows, fields) also stay on multiples of 4: 32, 36, 40, 44, 48. Font size and line height follow the project's type scale, not this one.

## Proximity

Space says what belongs to what. Related things sit close together; different groups are clearly apart.

The golden rule: the space between groups is at least twice the space inside them, and preferably three times. The simplest pair is 8 px inside a group and 24 px between groups. A small difference, like 16 against 20, separates nothing, and the screen reads as one continuous list. Always compare the two numbers.

The same goes for cards: the distance between two cards is larger than the padding inside them. If a card has 16 px of padding and sits 12 px from its neighbor, the two look like a single block.

From smallest to largest, the order is usually:

1. a label and its content (4 to 8 px)
2. items in the same group (8 px)
3. a block's inner padding (16 px)
4. the distance between groups and between blocks (24 px)
5. the distance between sections, the largest space on the screen (32 px or more)

The opposite mistake exists too: too much space between things on the same subject makes them look like different subjects. It happens a lot in grids with columns of different heights, when a block is pinned to a grid row and leaves a gap under its neighbor. In that case, let each column flow on its own (a flex column, or a grid with no shared rows).

More space doesn't fix a messy screen. Raising every spacing value leaves each element loose, with no group, and makes the screen longer until the primary button drops below the first screen. Before raising any spacing, fix the scale, the groups and the margin, and check that the main action is still visible without scrolling.

## Two kinds of screen

Decide the kind of screen first, because the numbers change.

Dense app screens are screens for working and coming back to every day: settings, lists, dashboards, tables, editors, internal forms. The person already knows what they're looking for, and extra space only adds scrolling. Avoid a cramped screen, but don't inflate it.

Marketing and reading pages are pages for reading or selling: landing pages, sales pages, blogs, public docs, email. The person is still deciding whether to stay, and breathing room guides the eye to what matters. Here it pays to be generous with empty space.

When in doubt, treat what lives inside the signed-in app as dense and what lives outside it as marketing. If a screen mixes both (a dashboard with an offer block), apply each kind's numbers to its own part.

| Measure | Dense screen | Marketing or reading |
|---|---|---|
| List row | 16 px on the sides; 56 px tall with one line of text and 64 with two, content centered vertically | rarely applies |
| Card padding | 16 px, the same on all four sides; 24 if the card is the screen's focal point | 24 px on desktop and 16 on mobile, the same on all four sides |
| Distance between cards | 24 px, more than their padding | 32 to 48 px |
| Distance between sections | 32 to 48 px | 64 to 96 px on desktop, 48 to 64 on mobile |
| Button | 40 px tall on desktop; on mobile, 48 px for the primary button; 16 px on the sides | 48 px tall, 24 px on the sides |
| Badge | 4 px by 8 | at least 8 px by 16 |
| Touch target (phones and tablets) | at least 44 px, 48 on primary buttons, 8 px between neighboring targets | 48 px, 8 px between neighboring targets |
| Running text | 60 to 75 characters per line | 60 to 75 characters per line (`max-w-prose`) |

A card's padding is the same on all four sides: the content sits in the middle of the box, with no side tighter than another. List rows, buttons and badges are the exception, because they are wider than they are tall and need more space on the sides.

Radius follows padding. When a rounded element sits inside another, the inner radius is the outer radius minus the padding between them: a card with a radius of 24 and padding of 16 calls for a radius of 8 on what's inside. With the same radius inside and out, the distance between the two curves gets larger at the corner than along the sides, and the corner looks crooked. When the padding is as large as the outer radius or larger, the curves no longer nest and the inner radius is free, as long as it stays at or below the outer one.

On mobile, the thumb needs large targets with room between them. Two buttons touching each other make people tap the wrong one, even when each has the right size.

## Alignment and grid

- Use one side margin for the whole screen: title, cards, labels and buttons start on the same vertical line. On mobile, 16 px from the edge on a work screen and 24 on a marketing page. An element indented 4 px more is enough to make the screen look crooked.
- Use one grid per screen, with the same gutter (the space between columns) across the whole row and a shared top line for the columns. Two different gutters side by side, like 40 px in one place and 20 in another, look like a mistake.
- Left-align paragraphs, forms, lists and content cards. Numbers in tables go right, so the digits line up in columns. Center only short titles, the top of a marketing page and empty states: centered text longer than one line is tiring, because every line starts somewhere else.
- Inside one block, pick one axis and keep it. Center, left and right mixed in a narrow column make the eye jump.
- For an icon with text, use `display: inline-flex; align-items: center; gap: 8px` (or 12 px in list rows with a large icon). The icon then sits at the vertical center of the text, with no margin nudged by eye.

## Responsive

Each screen size gets its own structure. Stretching the phone version onto a tablet or a monitor leaves lines too long and empty space that does nothing.

| Range | Columns | Gutter | Side margin | Structure |
|---|---|---|---|---|
| Phone | 4 | 16 px | 16 px on work screens, 24 on marketing | one thing at a time, navigation at the bottom |
| Tablet | 8 | 24 px | 24 px | list and detail side by side, navigation in a side rail |
| Desktop | 12 | 24 px | 32 px or more | full side menu and a max width on the content, so text stays easy to read |

- On a tablet, use the extra room to show two things at once (the list and the open item, for example) instead of making everything bigger.
- Set breakpoints by content, not by device. Drag the window slowly from 320 to 1920 px (or, if you can't drag, resize in steps of 40 to 80 px and on both sides of every media query in the CSS) and note where something breaks: text that gets too long, cramped cards, a column with a gap below it, a label squeezed into a narrow column, a button that wraps to a new line. Each of those is a breakpoint. Device widths (390 for a phone, 820 for a tablet, 1440 for a laptop) are only for checking the result.
- The ranges in the table are approximate. If the project already defines breakpoints, those win; only point out where the content breaks between them.

## How to work

1. Set the structure before the details: first the macro (columns, sections, order of blocks), then the micro (spacing inside each block).
2. Prefer `gap` on the flex or grid container to a margin on each child. Different margins on each item (12, 4, 14, 18 px) are the most common source of broken rhythm.
3. When refactoring messy code, say in a few lines what caused the mess (off-scale values, outer space smaller than inner space, mixed alignments) and then deliver the clean code.
4. When auditing a live page, measure instead of estimating from a screenshot. Run `scripts/audit.js` in the page, or read the computed values yourself (`getComputedStyle` for padding, margin and gap; `getBoundingClientRect` for positions and distances). Count how many values are off the scale and how many different values the screen uses (the target is 3 to 5), compare outer and inner space in each block and check that everything starts on the same margin. Do it on phone, tablet and desktop, and check the widths between them to find where the layout breaks. Also say what is already right, so the person knows what doesn't need touching.
5. Visual identity (colors, fonts, the signature element) belongs to the project. This pass decides the rhythm of the spacing. When both touch the same point, follow what the project already uses.
