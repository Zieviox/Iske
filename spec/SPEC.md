# Iske spec, working draft (2026-11-25)

Status: DISCUSSION ONLY. Nothing here is built. Build only when Gtex says "build".

This file has three parts:
- **Part A: Decisions** made in discussion with Gtex (newest wins over Part B).
- **Part B: History and discussion** (where Iske came from, what was cut, what stays, what PP needs).
- **Part C: Baseline spec v0** from the zip "iske 5.zip", copied unchanged. Where Part A disagrees, Part A wins.

Words: component, variant, props, children, id. No invented terms.

---

# Part A: Decisions (2026-11-25)

**Rule from Gtex: only what he confirms is official.** Everything else here is a proposal for testing. Status tags: **[CONFIRMED]** said or agreed by Gtex, **[PROPOSED]** my wording or guess, not yet confirmed.

## A0. Syntax at a glance (as of 2026-11-30; only Gtex-confirmed items, see sections below)
```
# Group                        group (one # per level)
Title letters -- modifiers     line shape, title first
L T I                          structure: list (direction option), text, image
b t x d  60,200                inputs: button, text field, toggle, date; a range alone = slider
b12  b_black                   style by ID from the style sheet
Title >  or  Title > Group     go to a group (arrow = button)
Title >>  or  Title >> Group    pop up the group
Title <                        go back
Title @function                run a function (lowercase, one word)
@DATA                          data (CAPS): basic types, arrays, structs; @PROFILE.NAME
@./file                        file path
@NAME x : @ON                  control writes into data;  :: two ways;  plain = read only
"help text"                    quoted text at the END of the line = help ('...' fallback)
-- x y z                       modifiers, separated by spaces
  c  pick one (on a toggle list)      m  move rows (letter proposed)
  k  select mode                      e  expandable (open);  ec  starts closed
  i  icon or image, source after @: i@./file
$name                          value passed into a reusable composite (declared on its heading line)
#### text T                    a second line is just a text child
Title ~name                    custom element: the app draws "name"; lines under it = fallback (A4o)
```

## A1. Principles [CONFIRMED]
1. The point of Iske is to avoid boilerplate. Short markers stay: `L T I` and `b t x s d` (`R` and the input `c` were replaced, see A4b and A4f). Do not replace them with full words like "button" or "dialog".
2. Features in the baseline (panels, sizing, custom elements, mappings, `id@target`, trust, coverage, colour roles, surface tiers) are NOT "too much too early" if PP needs them. Do not cut them for being early.
3. No hard coded "common systems". (Exact meaning not yet confirmed with Gtex: either "do not copy kits like Material or A2UI" or "the component list is data, not fixed in the app". Ask before relying on it.)

## A2. Line shape [PROPOSED: Gtex corrected my wrong order, title first matches the baseline]
Title first, then markers: `Delete b >> Confirm`. Never `b Delete`.

## A3. Navigation and pop-up [CONFIRMED: `>` go to, `>>` pop up, arrow marks a button, `b` stays elsewhere. PROPOSED: dropping old `Confirm b` auto-navigation]
| Syntax | Meaning |
|---|---|
| `Confirm >` | button, goes to group Confirm (name matches) |
| `Delete > Confirm` | button, goes to group Confirm (name differs) |
| `Confirm >>` | button, opens group Confirm as a pop-up instead of switching |
| `Delete >> Confirm` | same, name differs |
| `Title <` | back |

- The arrow itself marks the line as a button. `b` is not needed on an arrow line. (Needed because of composites: a line with children could otherwise be a group or text.)
- `b` stays for a button with no arrow (and to make all children of a list buttons: `Menu L b`).
- A plain name match WITHOUT an arrow (baseline auto-navigation, `Confirm b`) is now replaced by `Confirm >`. Open: whether to keep the old form too (baseline principle 4 says one way to write each thing).
- A pop-up only says "on top, the current screen stays underneath". How it looks (centred box, bottom sheet, menu) is NOT decided; Gtex said it was not the point. See open items.

## A4. Functions [CONFIRMED: `@function`, no spaces. OPEN: bare `@`, needs testing]
- A function button is written `Title @function`, one word, no spaces: `Clear cache @clear_cache`.
- Function names have no spaces.
- This replaces the baseline rule of binding by a comment above the function (`// @Clear cache`).
- OPEN (tempting, needs testing): a bare `@` uses the button's own title as the function name, converting spaces and case (`Clear cache` to `clear_cache`).
- Mind: `@` is also used in the style sheet (`@primary`, `@scale`). Different file. Not yet confirmed as fine.

## A4b. Letters, direction and modifiers [CONFIRMED by Gtex 2026-11-25]
- Options are letters, not full words (fast to use). Exact spelling is settled later, when each is used.
- Letters come in three groups: structure (`L T I`), inputs (`b t x s d`) and modifiers.
- `L` takes a direction option: down, across, or both (both = grid). `R` goes away. Spelling: later.
- Scroll or fit is an option on every element. Spelling: later.
- A choice is a list of toggles with the modifier `c` ("pick one"). `c` no longer is an input. Without `c`, pick many.
- Order on the line matters: input letters after `L` pass down to the children, letters before (or without) `L` apply to the line itself. Modifiers are after `--` (A4f, A4m).

```
## Theme L x -- c
### Light
### Dark
```

## A4c. Data with `@` [CONFIRMED by Gtex 2026-11-25]
After `@`: lowercase is a function, CAPS is data. Data supports basic types (text, number, yes/no) and arrays.

```
Clear cache @clear_cache     runs a function
Volume 0,100 @VOLUME         slider (a range alone) holds the number VOLUME
@BLOCKS L                    list repeats once per item in the array BLOCKS
```
How a repeated child reads fields of its item: see A4d.

## A4d. Titles as data, structs [CONFIRMED by Gtex 2026-11-25]
- A title can be data instead of written text. Structs (data with fields) are supported.
- Inside a repeated list, a bare field name is auto-detected from the item: `@NAME`, `@ON`.
- A full path with a dot also works, in and out of lists: `@PROFILE.NAME`.

```
## @BLOCKS L
### @NAME x @ON
```
Auto-detect is to be tried and refined in use.

## A4e. Style on a letter [CONFIRMED by Gtex 2026-11-25]
A style from the style sheet goes on the letter by its ID: `b12` (style 12) or `b_black` (style named black). The colon forms (`b:12`, `b:accent`) are dropped, but kept in Parked ideas in case R&D needs them.

## A4f. Modifiers after a marker [CONFIRMED by Gtex 2026-11-25; the marker is `--`, see A4m]
- Line shape: `title letters -- modifiers`. The modifiers apply to the whole line, not to one letter.
- Several modifiers are separated by spaces: `-- m k`. A modifier can have more than one letter and can be a sub modifier of another: `ec` = expandable, default closed.
- `:` is reserved for a return type (meaning to be defined), not for modifiers.
- Modifier letters are lowercase. Each letter means one thing only.
- The letter `m` for "move" (drag to reorder) is only PROPOSED. Gtex wants a meaningful letter; not yet confirmed.
- The title can be data, so nothing is typed: `@BLOCKS L -- m` (see A4d).

```
## @BLOCKS L -- m
### @NAME x @ON
## Theme L x -- c
### Light
### Dark
```

## A4g. Data direction `:` and `::` [CONFIRMED by Gtex 2026-11-25 ("Guess so")]
```
### @NAME x @ON      shows ON, changes nothing (read only)
### @NAME x : @ON    the control writes its value into ON
### @NAME x :: @ON   two ways: shows ON and writes it back
```
Telling title data from value data: by position, before the letter is the title, after it is the value. Gtex: "Up for testing", so not final until tested.

## A4h. Reusable composites and passed-in values [CONFIRMED by Gtex 2026-11-25 ("Works")]
- `@` means external: data and functions outside the layout.
- A composite's own passed-in values are marked `$`. The composite declares them on its heading line.
- The caller fills them from external data, in the same order.
- A use is a normal line that names the composite: `Block @NAME @ON`.
- Earlier idea, superseded: matching struct fields by name with a bare `Block @ITEM`, and renaming with `=`. Still parked (A6) in case it is useful.

```
# Block $name $on
## $name x :: $on

## @BLOCKS L -- m
### Block @NAME @ON
```

## A4i. Second line under a row [CONFIRMED by Gtex 2026-11-25: no extra functionality, it is plain nesting]
A second line is just a text child. No new syntax. How it is drawn (smaller, quieter) is the renderer's job.

```
### Text file @text_file
#### Put its text in the box T
```

## A4j. Help text [CONFIRMED by Gtex 2026-11-25]
- Help text is a quoted text at the end of the line: `"this text here"`.
- A quote at the start of the line is the title (baseline rule); a quote at the end is the help. Position tells them apart.
- Single quotes `' '` are the fallback for either, if a clash needs one.
- Research behind it: pros attach help as its own text linked to the control, separate from the label (web `aria-describedby`, iOS `accessibilityHint`, Android `hint`). Help is not the same as the second line (A4i), which is always visible; help can be shown on demand ("?" mode).

```
### Text file @text_file "Puts a file's text in the box"
```

## A4k. Icon or image on a line [CONFIRMED by Gtex 2026-11-25]
- Names always come first on the line. An icon or image is a modifier (after `--`), and its source is given with `@`. The format after `@` decides what it is: `@clear_cache` function, `@NAME` data, `@./file` file path.
- The modifier letter `i` means "icon or image" ("Can be icon or image so I guess yeah"). Note it sits next to capital `I` (image structure); to be watched in use.

```
### Text file @text_file -- i@./file
### @NAME x :: @ON -- i@ICON
```

## A4l. Fold and select [CONFIRMED by Gtex 2026-11-25]
- Fold and select are modifiers, not new components.
- Fold: `e` (M3 expandable list item, open by default), `ec` starts closed. See A5m.
- `k` = select mode ("pick many rows, then act") on a list, e.g. `@BLOCKS L -- m k`. `s` is taken by slider, so `k`.

## A5. Open items
1. Meaning of "no hard coded common systems" (A1.3). Ask before relying on it.
2. ~~How a pop-up chooses its look~~ settled in A5o: drawer (`d`) or floating panel (`>>`).
3. Bare `@` using the button's own title as the function name (A4). Needs testing.
4. Keep the old auto-navigation `Confirm b`, or only `Confirm >` (A3).
5. Letter for reorder: `m` is only proposed (A4f). `i`, `p`, `pc`, `k` are "to try in use".
6. What `:` as a return type means for functions (A4g only covers data direction).
7. Position rule for title data vs value data is "up for testing" (A4g).
8. Spelling of `L` direction (down, across, grid) and of scroll or fit (A4b).
9. Still missing from the PP list: toast, banner, drawer, the "?" and spotlight layers, badges, status dots, tags (B3).
10. Prism's question list, B6: scope (every screen except chat and message bar?), plugins drawing their own sheets, tap with command and data, where it lives and how it is tested, and whether every element carries `id`, `help`, `shortcut`.

## A4m. Modifier marker is `--` [CONFIRMED by Gtex 2026-11-30]
One `--` per line part, before all its modifiers: `## Plugins > -- i@./plugins n@UPDATES`. A keyboard's — or – counts too, but only when everything after it is a modifier, so a dash in a title stays text.

## A4n. What `~` was meant for (Gtex 2026-11-25)
The baseline text (C 11.2) reads `~name` as a hand-coded "custom element". Gtex's intent was different: `~` uses a group as a type or preset (a new copy built from it), instead of placing that group itself. Close to our reusable pieces (A4h). Gtex: maybe not needed; parked. Name match stays; bring `~Block` back if a name clash shows up in testing.

## A4o. Custom elements `~name` [CONFIRMED by Gtex 2026-12-14, decision card in Reel: "Yes, ~name (spec 11.2)"]
This replaces the parked meaning in A4n (newest decision wins). `## Stage ~stage` is a custom element (section 11.2): the app draws `stage` with its own code. The line keeps everything a line has: its title (the label and the state key), help, `>` or `@function` (a tap), and modifiers (`hd`, `ht`, `of`, `bd` ...). The lines under it are the fallback (11.3): a wrapper that does not know the name draws them; with none, it shows the label. In "A | B" a custom element fills the free room, as text and lists do.
- Tree node: `{ t: 'custom', k, name, label, help, look, kids, on }`.
- A wrapper takes the app's draw functions by name (DOM wrapper: `mount(host, { custom: { stage: (node, D) => vnode } })`). Layout files cannot carry code (11.7): only names the app gave are drawn.
- First user: Reel (`~stage`, `~timeline`, `~board`). Shared case: `test/cases/custom`.

## A5e. From Settings TRY 1 (Gtex 2026-11-25)
- Data list with a caption: word title first, then the data: `## Theme @THEMES L x :: @LOOK.THEME -- c`.
- Range on a slider: `60,200`, no slash. Spelling (in the playground): `## UI scale s 60,200 :: @LOOK.SCALE` (a separate word, since `s60` would read as a style ID).
- Badge: modifier `n@DATA` (proposed, letter not confirmed): a number shows a count (0 hides it), yes shows a dot. `## Plugins > -- i@./plugins n@UPDATES`.
- Title that changes with state: title from data, `## @SAFE_MODE_LABEL @safe_mode` (with no words left, the first data is the title). No new syntax.
- Rows plugins add: a repeated data list, `## @PLUGIN_ROWS L` / `### @LABEL @run`. No new syntax.

## A5f. Tabs and dropdown [PROPOSED, in the playground for testing, 2026-11-25]
Sub modifiers of `c` (pick one): `ct` draws the choices as tabs, `cd` as a dropdown. Each choice's own lines show below it only while it is picked, so no "show only when" syntax is needed for tabs.
```
## Tab L :: @PLUGINS.TAB -- ct
### Profile
#### Editing @PROFILES L :: @PROFILE.NAME -- cd
### Catalogue -- n@UPDATE_COUNT
#### Filter L x :: @PLUGINS.FILTER -- c
```
`cc` draws the choices as chips (wrapped pills). `cd` is drawn like the wireframe: a card with the picked value, the caption under it and a chevron; tapping opens the choices. A badge whose data is a word (`Update`) shows as a pill.
Wireframe screenshots for comparison: iske/wireframe-shots/.
Open: "show only when" for other cases (Update all only with updates), top bar buttons, a row that is both a toggle and a tap.

## A5g. Smart defaults, no fixed slots (Gtex 2026-11-25: slots only as a last resort) [in the playground for testing]
- Parts of `A | B` size from their content: buttons and toggles take what they need; text (T), fields (t s d) and lists fill the rest. A style's `grow` overrides.
- A button whose title is one symbol (‹ ▷ ? ✕) with no second line draws as a round icon button, anywhere.
- If a screen's first line has its own back button (`<`), the built-in top bar steps aside.
- The built-in top bar is the same line a screen could write: `‹ < | Title T_bar` (no ‹ on the first screen), drawn by the same rules (Gtex 2026-11-25).
- Bar parts go on the group's own heading (Gtex 2026-11-25): `# Plugins | ? @help | ✕ @close`. Short parts (icon or one word) sit in the bar next to the title. Only nested lines (`##` and deeper) split side by side; `|` on a `#` heading always means bar parts (Gtex 2026-11-25). A modifier may later pick tabs instead (letter not chosen). Writing the whole bar is still possible: `## ‹ < | Plugins T_bar | ▷ >> Plugin Guide | ? @help | ✕ @close`.

## A5c. Side by side `|` and line `-` [CONFIRMED by Gtex 2026-11-25]
`|` splits a line into parts side by side (Gtex 2026-11-25): `### Outline L | Text t` = Outline on the left, Text on the right, each a full element with its own letters. Spaces around `|` are required. (Split view / columns.) A plain horizontal line is `## -` on its own line (Gtex 2026-11-25). In the playground: `## |` alone warns; lines under a split line belong to its first part.

## A5d. Styling, first try [PROPOSED, in the playground for testing, 2026-11-25]
- One prop per line under a `# id` heading; a blank line ends the block. Old one-line form still read.
- `main light` or `main dark`: the mode styled by hand. The other mode is built with Material Color Utilities (0.4.0): same hue and colourfulness, Material's tone for that role (primary 40/80, on-primary 100/20, container 90/30). A `light` or `dark` line overrides one value.
- A colour block: `%primary` on its own line (no `#`, Gtex 2026-11-25) then `light #2457d6`. [CONFIRMED by Gtex 2026-11-25: colours are marked with `%`, not `@`, since `@` is data.] Used as `bg %primary` (or `bg primary`).
- A style named after a letter (`# b`) styles every line with that letter; an ID (`b12`) adds to it for one line.
- [CONFIRMED by Gtex 2026-11-25] Style props are full words (style file, not layout): background, color, radius, text-size (1-5), gap (0-4), margin (0-4), width (px or %), grow, align (start/center/end). Short names (bg fg round size w m weight) still read in the playground.
- Letter styles: b button, t text field, x toggle, d date, T text, I image, L list (a slider has no letter; style it by its line).
- Gtex 2026-11-25: one colour is enough. `%primary` alone builds every colour in both modes (Material Color Utilities, fidelity scheme); the main mode keeps it exact. Optional %secondary, %tertiary, %neutral, %neutral-variant, %error steer their own families (like Theme Builder core colours). Manual stays: writing any colour by name overrides it, and new names (`%brand`) can be added. Colour picker on the Style tab, testing only.
- Open: heading form vs indented lines.

## A5b. From the playground check (Gtex 2026-11-25)
- `$value` inside a quoted help text (filled in from a passed value): NOT agreed. Needs research and testing. Gtex's alternative to test: give it as a modifier, `/$value`. Implemented in the playground for testing: `## $name x :: $on -- $help` (also works as `/$help`). Quoted help stays literal text.
- Captions on named lists and the top bar (group name plus Back) are modifiers with defaults: on unless a modifier turns them off. Letters not chosen yet.
- Still open: pop-up look (playground always draws a bottom sheet), and whether `:` starts from the data's value.
- **Styling is a placeholder** (Gtex 2026-11-25): the style file (props `bg fg weight w m gap size align round`, colour roles, `12 bg:...`) comes from the baseline and has NOT been discussed. Nothing about styling is decided.

## A6. Parked ideas (kept on purpose, may come back after R&D)
Gtex: keep all ideas somewhere because things might need adjusting after R&D. Nothing in this list is official.
- **Colon style form** `b:12`, `b:accent` (baseline canonical form) and the other spellings.
- **`R` (row)** as its own letter; replaced by an `L` direction option.
- **`c` as an input** (choice with dropdown, radio, segmented, chips); replaced by the modifier `c` on a toggle list.
- **`G` letter** (explicit group) and the old names page and panel.
- **Binding functions by a comment** above the function (`// @Clear cache`) and baseline auto-navigation by matching name (`Confirm b`).
- **Bare `@`** taking the button's own title as the function name (spaces and case converted). Needs testing.
- **Full-word components** (button, dialog, bottom sheet) and Prism's earlier draft with `type`, `props`, `children`: dropped, Gtex wants letters.
- **Prism's idea: every component carries `id`, `help`, `shortcut`**, so "?", Find and Quick start read the same data. Not discussed yet.
- **A2UI** as the base or as a source of names. Not used.
- **Iske and Figma plugin, two-way** (Gtex 2026-11-25, for later): Iske text builds Figma screens (groups to frames, `L` to auto layout, `>`/`>>` to Navigate/Open overlay, style IDs to variants, roles to variables with light/dark modes, `$` values to component properties); Figma edits on variables, styles and main components write back to Iske. Each Figma element keeps its source line in plugin data. Data, `:`/`::`, functions, `m`/`k` stay Iske only. Open: an edit inside one use of a reusable piece (change the piece or override?). Needs the Figma desktop app; the phone app runs no plugins.
- **Themes and sub themes** (Gtex 2026-11-25, then dropped as muddying): one style file per theme with `from ./default`; modifier `th@./ember` for part of a screen.
- **`~` as custom element** (baseline C 11.2): `## Route Map ~map` draws a hand-coded widget from the app's own list; children are the fallback. Kept as backup.
- **`~` as type or preset** (Gtex's intent, A4n): `### ~Block @NAME @ON` makes a copy of a group explicitly, instead of matching by name. Kept as backup in case name matching clashes.
- **Standard component names** (Bottom sheet, Navigation drawer, Dialog, Menu, Snackbar, Banner, Scrim, List item, Subheader, Disclosure, Reorderable list, Tabs, Switch, Radio group, Segmented button, Select, Chips, Text field, Checkbox, Button with variants, Badge, Chip). Not adopted as syntax.

---

# Part B: History and discussion

## B1. Where Iske came from
- Iske is Gtex's description language for user interfaces (layout, style, functions in three files). It was written before this discussion, in the kit "iske 5.zip" (README, REFERENCE, SPEC, example, playground, old).
- Version history, from SPEC section 14 and old/:
  - **v0, "page" with `G`.** The top-level unit was a page (`# Page Title`, `> Page Name`). `G` was a structure letter (group, no repetition).
  - **v0.1, "panel".** Page renamed to panel. `G` still there.
  - **Current (v0 in Part C).** Top-level unit is a group, found by name at any depth. `G` dropped, because a line with children and no letter already is a group. Panel now means visual separation only (draft).
- `G` could return if a group ever needs to be written explicitly, for example to pass an input letter down without `L`.
- `page` may still be useful later, for a group that stands alone as a full page.

## B2. Why a schematic for PP
- PP (PromptPipe) needs plain data that describes each screen as components, which the app draws. Goal from Gtex: based on what PP actually needs.
- Design docs already point this way: Strategy 1 (one schema per collection gives one generic viewer and one generic form), Strategy 11 (one set of CSS variables, "a few component classes"; today about 70 classes, many abbreviated), and the `Ui` record (sheets, drawer, site view, selection, query, help, tour, composer, unfolded, scroll, unseen, toasts). A dialog's OK already runs "a command id and its data", so taps can be plain data.
- Screen is drawn with Preact and htm, components are plain functions without their own state.
- Release note from Prism: the CSS and component cleanup is not needed for release. The schematic is a post-release refactor unless Gtex decides otherwise.

## B3. What PP's screens contain (inventory, about 20 components, about 70 classes)
| What it is | Used for | Standard name |
|---|---|---|
| Sheet (from the bottom) | every sheet | Bottom sheet |
| Drawer (from the left) | chats list | Navigation drawer |
| Dialog | confirm, text prompt | Dialog |
| Menu card | the ... and provider menus | Menu |
| Toast (stacked) | notices | Snackbar (toast) |
| Banner | safe mode, notices on top | Banner |
| Help layer and card, glowing highlight | the ? mode, guide spotlight | Tooltip / Coach mark |
| Dim layer behind a sheet | | Scrim |
| Item (icon, label, second line, right side) | almost every row | List item |
| Section label | headings in sheets | Subheader |
| Fold | thinking, guide text, sections | Disclosure / Accordion |
| List (keyed, drag reorder, select mode) | chats, blocks, queue | Reorderable list, multi-select |
| Empty state | "None yet" | Empty state |
| Tabs | Plugins, site view | Tabs |
| Switch | toggles | Switch |
| Choice, drawn four ways | settings, pickers | Radio group, Segmented button, Select, Chips |
| Text field, search, textarea | names, search, forms | Text field, Search field |
| Select checkbox | select mode | Checkbox |
| Button (round icon, pill-shaped, main, danger, actions under replies, send) | everything | Button with variants |
| Badge/count, status dots, tags | indicators | Badge, Chip/Label |

Stay as code (not in the schematic): the chat (turns, reply, thinking, code-copy, versions, live, failed, queued, jump, "new reply"), the composer (message bar), the header (top app bar), the site view's bar, logs.

PP terms win over old words: block (a profile's line), provider, template, toggle, options, prompt library, "Pages at once". Never "pill", "kind" or "part".

## B4. Comparison with A2UI (Opus)
A2UI covers about half: Modal, Tabs, Text, TextField, CheckBox, ChoicePicker, Button, Row/Column, List. Missing: drawer, menu, toast, banner, fold, help layer, reorder and select, indicators (about eight custom components). Prism's earlier suggestion (not accepted): our own small language, reusing A2UI names where the meaning is the same. Gtex then supplied the Iske kit as the baseline, so Iske is the base language, not A2UI.

Prism's earlier draft shape (superseded by Iske, kept for ideas): every component can carry `id`, `help` and `shortcut`, so the "?" mode, Find and Quick start all read the same data (the spec wants a one-line help next to every control); CSS classes equal component names plus one variant word; plugins could draw their own sheets with the same data.

## B5. Iske clutter review (Prism, from the baseline)
Gtex said the baseline still felt cluttered. Prism listed:
1. One-letter markers with a case rule.
2. End-of-line markers needing quotes.
3. Four ways to write one style reference (`b12 b:12 b_12 b:accent`).
4. Numeric style names.
5. Three ways to navigate.
6. Inherited input letters.
7. Functions bound by comments.
8. Panels, percent sizing, weights, margins, spacing, scale.
9. Custom elements, mappings, `id@target`, trust, coverage.
10. 16 colour roles and automatic surface tiers.
11. The "Old" history in the spec.
Missing for PP: drawer, dialog, toast, fold, reorder, select, help text per element.

Gtex's answers so far: keep the letters, keep items 8 to 11 if needed, arrows and `@function` as in Part A. Items 3, 4 and 7 were not answered except where Part A changes them (function binding is now `@function`).

## B6. Question list for the schematic (ask ONE at a time)
1. Scope: should every screen except the chat and the message bar be described by Iske?
2. Use the standard component names above (bottom sheet, dialog, menu, ...) as the vocabulary?
3. Is Choice one component with variants (radio, segmented, select, chips)?
4. Does each component carry `id`, `help`, `shortcut`?
5. Do plugins use the language for their own sheets?
6. Iske as is, or a subset or changes (A2UI is no longer the base)?
7. Props per component (a short table, one component at a time).
8. How a tap is written (command id plus data), and how forms bind to records. Part A covers navigation and function buttons only.
9. Where it lives (one file per screen, or code that returns data) and how it is tested (screenshot script).

## B7. Rules for building later
Only after Gtex says "build". No reviews, no release talk, no unrelated proposals. Short messages, one question at a time, plain words.

---

# Part C: Baseline spec v0 (from iske 5.zip, unchanged)

## Iske: Specification (draft v0)

**Iske** is a markup-style **description language** for user interfaces. It says what is on screen and what is interactive. It does not say how anything is implemented. Each target (web, Compose, SwiftUI, ...) decides that.

Goals: easy for a human to read and write, and easy for tools and LLMs to generate and validate.

Status key used below: **[implemented]** works in the playground, **[draft]** decided in principle but not built, **[open]** undecided.

---

## 1. Principles

1. **Description, not implementation.** The spec has a grammar, a default vocabulary and interpretation rules. Nothing about how to run it.
2. **Dynamic by default.** Unless marked otherwise, every element is meant to be live: its content, labels and visibility can change at runtime. Renderers map this to their native reactivity. A marker for static elements is **[open]**.
3. **Defaults are overridable, never a ceiling.** Defaults cover the common case. Anything can be set explicitly in the style sheet.
4. **One way to write each thing.** Tools should normalize to the canonical form.
5. **Small core, open vocabulary.** Unknown element or input names are not errors in the language. A renderer either knows them or applies its own fallback (like unknown HTML tags). Custom and platform-specific behavior is allowed and lives outside the layout (section 11).

## 2. Files

A project has three parts:

| Part | Purpose | Example file |
|---|---|---|
| Layout | Structure and interactivity | `app.layout` |
| Style | Look, sizing, color scheme | `app.style` |
| Functions | Behavior, in the host language | `app.functions.js` |

Layout never says what anything looks like. Style never says what exists. Functions never say where things are.

### 2.1 Reading as Markdown

A layout file can be read as plain text or in any Markdown viewer. Its `#` lines look like a Markdown outline, so a viewer or editor gives you folding, a table of contents and jump-to-section with no Iske tooling. This is a convenience, not a requirement. Iske is not Markdown, renderers do not need to support Markdown, and Markdown's own limits (headings stop at six levels, `//` comment lines show as plain text) do not apply to Iske itself.

## 3. Layout grammar **[implemented]**

One element per line. Depth is the number of `#` characters.

```
# Group Title
## Container L
### Item
```

- A top-level (`#`) line is a **group**. The first top-level group is the start screen.
- Each deeper level nests inside the nearest shallower line above it.
- Blank lines and lines starting with `//` are ignored.
- Line shape: `#... Title [markers] [navigation]`

### 3.1 Titles

- Titles may contain spaces: `Storage Info`.
- Markers are read **from the end of the line**. Everything before the trailing markers is the title.
- To force a title that ends in something marker-like, quote it: `"Plan A" b`. A quoted title is always literal.
- The title is also the element's name, used for state keys, group lookup and function binding.

### 3.2 Markers

A marker is a single letter, optionally followed by a style reference.

**Caps mean structure (layout):**

| Letter | Meaning |
|---|---|
| `L` | List (column of items) |
| `R` | Row |
| `T` | Text (label or paragraph) |
| `I` | Image |

**Lowercase means input (takes interaction):**

| Letter | Meaning | Value it carries |
|---|---|---|
| `b` | Button | none |
| `t` | Text field | string |
| `c` | Choice (dropdown, radio, segmented: renderer decides) | selected option |
| `x` | Toggle | bool |
| `60,200` (a range alone) | Slider | number |
| `d` | Date | date |

The set is deliberately small. Elements and inputs can be added later by convention (section 11). The reference sheet for a project is the list of known letters.

An element without any marker is a plain text label if it has no children, or a **group** if it has children. A group is a column container with no letter of its own, and it can sit at any depth: at the top, or inside another group. A `c` element's children are its options.

### 3.3 Style references

Attach a style ID to a letter. These forms are equivalent. The canonical form is `b:12`:

```
b12     b:12     b_12     b:accent
```

IDs are **defined in the style sheet and used in the layout**. Many elements may share one ID. A missing ID produces a warning and the default look.

### 3.4 Input inheritance **[implemented, direct children only]**

An input letter on a structure element (`L` or `R`) is inherited by its **direct leaf children**. A group has no letter, so use `L` when a plain column should pass an input letter down:

```
## Menu L b:accent       <- every child below is a button styled "accent"
### Settings
### Storage Info
```

- A child with its own input letter overrides the inherited one.
- The letter applies to the children, not to the container itself.
- Deeper inheritance and an opt-out marker are **[open]**.

### 3.5 Navigation **[implemented]**

| Syntax | Meaning |
|---|---|
| `Title b > Group Name` | Button goes to the group |
| `Title b <` | Button goes back |
| `Group Name b` | **Auto-navigation:** a button whose title equals a group name goes there with no arrow |

- Group names match case-insensitively. An explicit `>` wins over auto-navigation.
- Groups can be nested, and a group is found by name at any depth. **[draft]** The playground only looks at top-level groups.
- Navigation works only on buttons. A button with no target and no function does nothing (or logs).
- "Back" means each target's own back mechanism (history, back stack).

### 3.6 Panels **[draft]**

A panel is purely visual separation: a block that sets a number of elements apart from their surroundings, such as a card or a section. It carries no behavior and is not a navigation target. The renderer decides how it looks (a card, a divider, extra spacing). How an author marks a panel, and how a label is shown or hidden on it, are **[open]**.

## 4. Sizing model **[draft; partly implemented as weight and w]**

- Everything is a **percentage of its parent**. The root is 100% of the screen.
- Siblings split the parent's main axis by **weight** (default equal). Explicit percentages are taken first, weighted siblings split the remainder.
- Spacing follows the guidelines (section 4.1), not per-element margins.
- Type uses semantic steps (size 1 to 5), not pixels. Targets convert to px, dp or pt.
- Targets enforce minimums (see section 7.3), even when percentages would give less.
- Overflow: shrink proportionally by default, then scroll.

### 4.1 Spacing

Spacing is semantic and set by the renderer, following Material 3 and platform conventions. It is not a uniform margin on every side.

- **Screen edge margin.** Applied to the left and right edges of the screen, chosen by screen size class: 16 on compact (phones), 24 on larger screens. Renderers may adjust it further on very large screens.
- **Gap between siblings.** Children of a container are separated by a gap from a step scale. Default: 8. Steps: 0, 4, 8, 16, 24. Interactive targets keep at least 8 between them.
- **Padding inside components** is the renderer's job and follows the component's native design. It is not necessarily equal on all sides (a button has more horizontal than vertical padding).
- **`m` is an override**, for extra margin on one element. It takes a percent: `m:2` for all sides or `m:2,4` for vertical, horizontal. Because percent margins are uneven in pixels when width and height differ, prefer the defaults.
- Units are density-independent (dp, pt, CSS px). The 4 and 8 increments come from Material's spacing system.

### 4.2 UI scale

Iske has two scale multipliers, and the effective scale is their product.

- **App scale:** `@scale n` in the style sheet sets the app's default size (default 1, range 0.5 to 3).
- **User scale:** the user's own setting (system text size or display size, browser zoom). Renderers should honor it by default.

Rules:
- Scale applies to density-independent values: type, gaps, edge margins, padding and touch targets.
- Percent sizes are not scaled, so at larger scales content wraps or scrolls instead of overflowing.
- Touch targets only grow with scale. They never drop below the minimum in section 7.3.
- Layouts must stay usable at large scales. WCAG asks that text can be resized up to 200% without loss of content (WCAG 1.4.4; confirm against the current standard).

## 5. Style sheet **[implemented]**

One definition per line:

```
// Roles: @name light dark
@primary #2457d6 #aec6ff

// Styles: id prop:value ...
accent bg:primary fg:on-primary round:12
```

Settings use the same `@` prefix as roles: `@scale 1.25` is the only reserved name so far.

### 5.1 Properties

| Prop | Meaning |
|---|---|
| `bg`, `fg` | Background and text color (hex or role name) |
| `weight` | Share of the parent's main axis (number) |
| `w` | Fixed percent of the parent's main axis |
| `m` | Extra margin, percent: `m:2` or `m:2,4` (vertical, horizontal) |
| `gap` | Space between children, step 0 to 4 (0, 4, 8, 16, 24) |
| `size` | Text step, 1 to 5 |
| `align` | `start`, `center`, `end` |
| `round` | Corner radius |

### 5.2 Color scheme

- Colors are **roles**, not raw values. A role has a light value and a dark value: `@role light dark`.
- Elements reference roles: `bg:primary fg:on-primary`. Switching light/dark re-resolves every role with no layout change.
- Built-in roles (Material 3 naming): `primary`, `on-primary`, `secondary-container`, `on-secondary-container`, `surface`, `on-surface`, `surface-variant`, `on-surface-variant`, `outline`, `error`, `on-error`, and the surface tiers `surface-container-low`, `surface-container`, `surface-container-high`, `surface-container-highest`.
- Project roles override built-ins of the same name.

### 5.3 Nesting and surface tiers **[implemented]**

Each nested container steps up one surface tier (low, container, high, highest) so depth is visible without shadows. Depth beyond the fourth level reuses the highest tier. A `bg` style overrides the tier.

### 5.4 Precedence

Explicit style value > style ID > built-in default. No cascade and no specificity rules: a value is whatever its own element says.

## 6. Functions **[draft]**

- Functions live in the host language, in a separate file.
- A comment directly above a function holds the **element title** (or an ID the project chooses). That binds the function to the element.
- The language does not dictate how developers wire things beyond that.
- The input type decides the function's shape: button takes nothing, text takes a string, toggle a bool, slider a number, choice the selected title, date a date.
- **Defaults come first.** An interactive element does the obvious thing without a function: a text field holds its value as state, a toggle or choice updates its own state, a button with `>` navigates. A function only overrides or extends that.
- Open: whether a function overrides auto-navigation when a button's title matches a group.

## 7. Defaults and standards

Built-in defaults follow established guidelines so an unstyled schema already looks right and is accessible.

### 7.1 Sources

- **Material Design 3**: https://m3.material.io. Color roles, type scale, shape, surface tiers. Content is Apache 2.0 / CC BY 4.0.
- **Apple Human Interface Guidelines**: https://developer.apple.com/design/human-interface-guidelines. Reference for native iOS realization.
- **WCAG 2.2** (W3C Recommendation, ISO/IEC 40500:2025): https://www.w3.org/WAI/standards-guidelines/wcag/. The accessibility floor.

### 7.2 Contrast

Every `X` / `on-X` role pair and every style setting both `bg` and `fg` should reach 4.5:1 (3:1 for large text, size 4 and up), in both light and dark. Tools **should warn** when a scheme fails. **[implemented]**

### 7.3 Touch targets

Interactive elements have a minimum size of 44 by 44 CSS pixels (WCAG 2.5.5 Enhanced); 24 by 24 is the hard floor (2.5.8). Targets enforce this regardless of percentage sizes. **[implemented for web preview]**

## 8. Interpretation rules (summary)

1. Dynamic unless marked static.
2. Structure letters are caps, inputs are lowercase.
3. Markers are read from the line end; the rest is the title.
4. An input letter on a container applies to its direct leaf children.
5. Style IDs resolve against the style sheet. Missing ones warn.
6. `>` navigates, `<` goes back, a button named like a group auto-navigates.
7. Colors resolve through roles for the active light/dark mode.
8. Nested containers step up surface tiers.
9. Interactive elements behave sensibly without a function.

## 9. Guidance for implementers (writing a renderer)

1. Parse layout into a tree: `{title, structure, input, structureStyle, inputStyle, nav, children}`. The playground's `parseNode` and `parseLayout` are a reference implementation (about 60 lines).
2. Parse the style sheet into roles and style IDs.
3. Resolve colors per mode, run the contrast checks, report warnings.
4. Map each element to a native control through a per-target table:

| Element | Web | Compose | SwiftUI |
|---|---|---|---|
| `L` | `div` column / `ul` | `Column` / `LazyColumn` | `VStack` / `List` |
| `R` | `div` row | `Row` | `HStack` |
| `b` | `button` | `Button` | `Button` |
| `t` | `input[type=text]` | `TextField` | `TextField` |
| `c` | `select` | `ExposedDropdownMenuBox` | `Picker` |
| `x` | `input[type=checkbox]` | `Switch` | `Toggle` |
| `60,200` (range) | `input[type=range]` | `Slider` | `Slider` |
| `d` | `input[type=date]` | `DatePicker` | `DatePicker` |

5. Back each element with the target's reactive state, so changes re-render only what changed.
6. Unknown elements or inputs: render as a plain group or text, or skip. Do not fail the whole screen.
7. Accessibility comes from the native control. Map nesting depth to heading levels and groups where the target supports it.
8. Report, don't guess: unknown style IDs, unknown groups, invalid navigation placement, failing contrast.

## 10. Guidance for authors

- Name things by what they are. Titles double as state keys and group names.
- Put all appearance in the style sheet. If you are tempted to describe a color in the layout, make a style ID.
- Prefer inheritance (`Menu L b`) over repeating a letter per line.
- Prefer roles over hex colors so light and dark both work.
- Keep one canonical form for style references (`b:12`).

## 11. Custom elements and platform-specific behavior **[draft]**

Nothing in Iske blocks custom or platform-specific behavior. The rule that keeps it portable: **the layout says what, and anything custom or platform-specific lives outside the layout** (in the style sheet, mappings and functions). Final syntax for 11.2 to 11.5 is **[open]**; the shapes below are the working proposal.

### 11.1 Adding vocabulary

A project can add letters for new structure or input types by convention: pick a letter, define its meaning and value type, and give each target a mapping. Keep the core small. If two inputs differ only in how they are drawn, make them one input and let the target decide. A project's extra letters go in its reference sheet.

### 11.2 Custom elements

A `~name` marker declares a custom element:

```
## Route Map ~map
```

The renderer looks `map` up in its own registry (name to native implementation). The element's title is its state key, like any other element. Children are its content.

### 11.3 Fallbacks

- If the renderer does not know a custom element, it **renders the element's children as fallback content**, so authors can provide a portable version by nesting one.
- With no children, the renderer applies its default: render a plain group, show the title as text, or skip, and **warn**. It never fails the whole screen.
- Registries may declare a fallback per element (`group`, `text`, `skip`, `error`).

### 11.4 Target mappings

Per-target mapping files override how an element is implemented on that target. They can be keyed by letter, custom name or specific title. Illustration only:

```
// app.web.map
b        -> component PrimaryButton
~map     -> component RouteMapWidget
Backup   -> component BackupScreen
```

### 11.5 Target-specific style

A style ID can be overridden for one target with `id@target`:

```
accent        bg:primary fg:on-primary round:12
accent@ios    round:50
```

### 11.6 Custom behavior

Functions stay in the host language and can be bound to any element, including custom ones. Functions may be split per target or branch on the platform. Iske does not restrict what a function does.

### 11.7 Trust

Custom implementations come from a registry or mapping the **app developer controls**. A layout file is data and cannot carry executable code, so a schema from an untrusted source (for example generated by an LLM) can only use components the app has approved. Raw native snippets belong in mapping files owned by developers, never in layout.

### 11.8 Coverage

Tools should report which targets can render every element a schema uses, so missing mappings are found before runtime.

## 12. Open items

- Static marker (opting out of dynamic).
- Nesting inheritance beyond direct children, and an opt-out marker.
- Other app-wide settings beyond `@scale` (screen-wide edge margin, gap, density).
- Whether `gap` and the edge margin should be settable screen-wide in the style sheet.
- Explicit grid and wrap behavior for lists, scrolling, anchoring and overlays.
- Seed-color generation of a full scheme (Material dynamic color).
- Whether the reference sheet is fixed by the language or shipped per project.
- Function binding syntax details and conflict with auto-navigation.
- Final syntax for custom elements (`~name`), target mappings and `id@target` style overrides.
- Canonical formatter.
- Panel marker syntax and label behavior (section 3.6), including keeping a name but showing no label.
- Whether `L` and a plain group should differ (for example, `L` as a list with repetition).

## 13. Versioning

Put a version at the top of the reference sheet. A schema should say which version it was written against so old files keep working when letters are added.

## 14. Old (moved, not deleted)

Things that were replaced are kept here, and full earlier copies of the kit are in `old/`. They may be useful later.

- **The `G` letter.** Originally in the structure table as: `G` | Group (container, no repetition). Inheritance was written as "an input letter on a structure element (`L`, `R`, `G`)". It was dropped because an untagged line with children is already a group (section 3.2). It could come back if a group ever needs to be written explicitly, for example to pass an input letter down without using `L`.
- **Naming of the top-level unit.** First called a **page** (`# Page Title`, `> Page Name`, "the first page is the start page"). Then briefly a **panel**. Now a **group**, found by name at any depth. A group can also stand alone as a full page, so `page` may still be useful later. **Panel** now means visual separation only (section 3.6).
- **Earlier copies.** `old/v0-page-G/` is the kit as first written (page, with `G`). `old/v0.1-panel/` is the version that renamed page to panel.

### A5h. Alignment modifier (CONFIRMED by Gtex 2026-11-25)
`ac` centre, `as` start, `ae` end, after `--` like any modifier. On a line it aligns that line (`Update all b_prim -- ae`). On a `#` heading it goes on the title part and centres the bar title (M3's centre-aligned top bar): `# Plugins -- ac | ? @help | ✕ @close`.
Looks: M3 defaults (sizes from the Compose material3 token files), flat rows, Material Symbols icons, `scale` / `text-scale` and `text-weight` in the style file, colours from three seeds (%primary, %neutral, %neutral-variant).

### A5i. Hide, toggle plus tap, number box (Gtex 2026-11-25)
- Hide `hd` and highlight `ht` (modifiers, CONFIRMED by Gtex 2026-11-25; replaces `-- -` and `@DATA-x`). `hd` alone always hides. `hd@DATA` hides while DATA has something. `hd@DATA-x` hides while DATA is x. `hd@DATA-` and `hd@DATA-0` hide while DATA is 0, no, empty or missing. `ht` takes the same conditions and highlights the row as an M3 selected item (secondary-container, full round). `#### Update all b_prim @update_all -- hd@UPDATE_COUNT-0`, `## Found @FOUND L -- hd@UI.QUERY-`, `### @NAME > Chat -- n@STATUS ht@CURRENT`
- A toggle line can also be tapped: several things on one line, no either/or. [CONFIRMED] `##### @URL x :: @ON @source_remove` (the toggle flips @ON, a tap on the row runs source_remove).
- Step is a modifier [CONFIRMED by Gtex; letter `st` PROPOSED]: `-- st` = steps of 1, `-- st5` = steps of 5. The range alone makes the slider (`1,10`). A stepped slider draws as M3's discrete slider with tick marks. Replaces the number box (`nb` dropped). `## Pages at once 1,10 :: @SITES.PAGES -- st`
- A quoted help text may also sit after the modifiers.
- Chips are a TYPE: `C` (M3's official name, chips) [CONFIRMED by Gtex]. Letters after C pass to the chips like after L. `C` = filter chips, several on by default [CONFIRMED]; `C -- c` = pick one; a chip line with `@fn` or `>` is a tap (assist chip). `cc` is gone. `#### Filter C :: @PLUGINS.FILTER -- c`
- Section headers and row text: stay M3; the wireframe is only a test reference [Gtex].
- Letters `ct`, `cd`, `n@`, `st`: OK for now (Gtex 2026-11-25, "We good for now"). Next when resumed: Chats drawer in Iske.

### A5j. Drawer modifier (CONFIRMED by Gtex 2026-11-25)
`d` on a `#` heading (Gtex 2026-11-25 11:00: drawer is used far more than date, so drawer gets `d`; was `dr`; a drawer is NOT a pop-up): the group opens as M3's modal navigation drawer (from the start edge, max 360 wide, surface-container-low, large end corners, scrim). Any `>` or `>>` to it opens the drawer; tapping the scrim or `<` closes it. `# Chats -- dfs | ✓ @select | ? @help | ✕ <`

### A5k. Grouped lists [CONFIRMED by Gtex 2026-11-25: default, flat stays as an option]
- Rows on the main screen are drawn as M3's segmented list (Compose `SegmentedListItem`): each run of rows is one block, 2dp gap between rows (ListTokens.SegmentedGap), outer corners CornerLarge 16, inner corners CornerExtraSmall 4, fill surface-container (the official sample's colour), 16 from the screen edge. Highlighted and dragged rows round to 16. Dividers become plain space. Drawer and pop-ups keep their own M3 looks.
- Style file: `lists grouped` (default) or `lists flat` (the earlier look).

### A5l. Chat rows in the drawer (Gtex 2026-11-25 11:00)
- Pin button leaves the row. Pin from inside the chat, or by press and hold on the row. NOTE for PC: show the pin on hover.
- Drag handle stays on the row.
- Tags stay (important); placement open (M3 would make them supporting text, a second line, row 72).
- Pinned stays foldable (`p`); `p` should look like M3's expandable list row (flat, chevron on the right), not a bordered box.

### A5m. Letter changes (CONFIRMED by Gtex 2026-11-25 11:02)
- Date input letter `d` -> `dt` (drawer took `d`, see A5j).
- Panel `p` / `pc` -> expandable `e` / `ec` (M3 expandable list item: flat header row, expand_more/expand_less on the right, children fold in place; `e` open by default, `ec` starts closed). M3 has no "panel".
- Drawer content follows M3 NavigationDrawerTokens: rows 56, full round, 12 from the sides, padding 16 start / 24 end, LabelLarge; open chat (`ht`) = secondary-container over the whole row; expandable headers on-surface-variant.
- Search bar = modifier `sr` on a text field (Gtex 2026-11-25 11:32: "search is a modifier"; letters `sr` proposed). Draws M3 search bar (SearchBarTokens: 56 high, full round, surface-container-high, BodyLarge, leading search icon); the title is the placeholder. `## Search chats, #tag t :: @UI.QUERY -- sr`
- Drawer letters (Gtex 2026-11-25 11:35, combined into one token): `d`, then `f` for full screen, then one side: `s` start, `e` end, `u` up (top), `b` bottom (default). Examples: `d` bottom, `ds` start, `du` up, `dfu` full from the top. The Chats drawer is full screen: `# Chats -- dfs` (Gtex 2026-11-26).
- Buttons in an expandable header row (CONFIRMED by Gtex 2026-11-26): parts after `|` on an `e`/`ec` header line sit in the header row, left of the chevron (same rule as a `#` heading's bar). `### @NAME @CHATS L -- e m n@COUNT | ✎ >> Folder`
- Recursion (CONFIRMED by Gtex 2026-11-27): a reusable block may use itself, like a function calling itself; it stops when its data runs out (renderer cap: 12 deep). Folders in folders:
  `# Folder $name $chats $folders` / `## $name -- e | ✎ >> Folder menu` / `### $chats L -- m` / `#### @NAME > Chat` / `##### @TAGS_TEXT T` / `### $folders L -- m` / `#### Folder @NAME @CHATS @FOLDERS` (subfolders sit inside the folder's expandable, so folding hides them); the drawer uses it as `## @FOLDERS L -- m` / `### Folder @NAME @CHATS @FOLDERS`. `$name` inside a title is filled like `@NAME`. Chosen over a `rp` modifier (could come later as a shortcut).
- Nested expandables indent 16 per level (Gtex 2026-11-28 "we can try"; M3 has no rule).
- Drag groups (CONFIRMED by Gtex 2026-11-28): `m` with a number (`m1`, `m2`) puts data lists in a group that trade rows. Drop on another list's rows (lands at that spot) or on an expandable header (lands at the top of its list). Plain `m` reorders inside its own list only. Chats drawer: Pinned, folder chats and loose chats are `m1` (drop on Pinned = pin), folders are `m2`. A row can't drop into itself.
- Stick to an edge (CONFIRMED by Gtex 2026-11-28): `ab` keeps a line at the bottom of its screen or drawer while the rest scrolls (and pushes it to the bottom when content is short); `at` does the same at the top. Same family as `ac`/`as`/`ae`. `## Settings > -- i@./settings ab`

### A5n. Find (TRY 1, 2026-11-28; layout iske/try-find.layout)
- Find = `# Find -- dfu | ✕ <` (full screen from the top), opened by 🔍 in the chat bar. The search itself is app code; the layout only shows `FIND` data: search bar (`sr`), Recent and Try chips (hidden while typing), the messages hint, then Chats, Functions (with shortcut on the right), Settings and Messages, each hidden when empty.
- Small additions while building it: chips (`C`) now show their caption; data chips take a tap from the line under them (`## Recent @FIND.RECENT C` / `### @NAME @find_run`).
- Several `hd` (or `ht`) on one line (CONFIRMED by Gtex 2026-11-28): ALL conditions must hold ("both"). Never blocked; a warning when two can't both hold (same data, different values). `## A -- hd@X hd@Y`
- User input `U` (CONFIRMED to try by Gtex 2026-11-28; covers keyboard, mouse and other devices): the words after `U` are triggers. Keys (`ctrl+k`, `f3`) run the line's action anywhere on the screen; `hold` (press and hold) and `rclick` act on the row the line sits under; `hover` shows the line as an icon button on that row (PC). The line itself draws nothing.
  `## Find U ctrl+k f3 >> Find` / `#### Unpin U hold @unpin` / `#### 📌 U hover @unpin`
- Data chips follow the list rule (implementation, not new syntax): the line under `## Recent @FIND.RECENT C` is the template for each chip, so `### @NAME @find_run` makes them taps.
- Renderer fixes 2026-11-28 (no syntax): in `A | B`, a text after a part that already fills sizes to its content (shortcuts, counts); `**word**` in text from data is marked (search matches); default style sheet has `hint` (M3 supporting text: on-surface-variant, 14), used as `T_hint`.

### A5o. Pop-up look (Gtex 2026-11-28: "either a drawer or a floating panel")
- `>>` opens a floating panel: M3 dialog look (DialogTokens: surface-container-high, CornerExtraLarge 28, 280 to 560 wide, padding 24, title HeadlineSmall 24/32). The scrim or Esc closes it. Anything that slides in from an edge is a drawer (`-- d...`). This closes open item A5.2.
- Dialog numbers, from standards (Gtex 2026-11-30: "UI fixes based on standards not vibes"), now Iske defaults in iske.css: width 280 to 560 and never past 95% of the screen (Android `dialog_min_width_minor` 95%); scrim black at 32% (M3 ScrimTokens opacity 0.32); action row = text buttons, end-aligned, 8 apart, 24 above the content (M3 dialog actions); each action at least 48 high (M3 / Android minimum touch target 48dp); focus moves into the dialog on open, first text field else first button, and the box is `aria-modal` (WAI-ARIA APG dialog pattern). Field label comes from data, never a generic "Value" (M3 text field: label names the input).
- Anchored menu (2026-11-30, asked by Spec Ops for Gtex's Site menu; no syntax, generalizes `>>`): a `>>` pop-up opened by a chip or icon button in a top bar draws as an M3 menu under its opener instead of a dialog (MenuTokens: surface-container, CornerExtraSmall 4, elevation level 2, 112 to 280 wide, 8 above and below, items 48 high with 12 at the sides, LabelLarge; no title, no dimming, tap outside closes). End-aligned with the opener when it sits past the middle. Opened any other way (key, a row, a text) it stays a dialog.
- Dropdown arrow on a chip (2026-11-30, no syntax): a chip whose tap is `>>` gets M3's trailing dropdown icon (arrow_drop_down, 18), `aria-haspopup`. `## @SITE_PILL C_pill >> Site menu` draws `Site · Model ▾`.
- Move arrows (2026-11-30, changes `m`): an `m` list without `k` always shows Move up / Move down beside the handle, so reordering never needs a drag (WCAG 2.2 SC 2.5.7 Dragging Movements). Icon buttons, 48 targets, dimmed at 38% at the ends (M3 disabled). With `k`, or with a drag group number (`m1`, the drawer: select mode's Move… and Pin are its single-pointer way), the handle shows and the arrows come only in select mode.
- Subheaders vs items (2026-11-30, Gtex "no difference between labels and items"; no syntax): list captions and expandable headers (`e`) draw as M3 list subheaders, TitleSmall 14/20 weight 500 in primary with 8 more above; items stay BodyLarge 16/24 on-surface with BodyMedium 14/20 on-surface-variant second lines (Compose ListTokens, TypographyTokens). Drawer items keep LabelLarge (NavigationDrawerTokens), so colour and space mark the headers there.
- `fl` on a growing box (2026-11-30, generalizes `fl`): `## Paste the answer here t -- ml8 fl` is a form field, with the title as its label above a filled container like the one-line `fl` field (corner 16, surface-container-high, min 56 high per the M3 text field container, 2 primary outline on focus). `ml` only sets how far it grows. Without `fl` the title stays the placeholder (the chat composer).
- `ml` with no number (2026-12-09, Gtex go: ⤢ opens the message box full screen): the growing box fills the screen's free height and scrolls inside past that (M3 full-screen dialog body; Gmail compose, Keep). `ml6` still grows to 6 lines. Was: bare `ml` = 4 lines (unused). Reason (anti-CMake): `ml` already says how far the box grows; no number = as far as the screen. TO REFINE LATER.
- Bottom bar (2026-12-09, Gtex OK on the deeper fix): lines with `ab` are a bar under the screen's scrolling lines, outside the scroll (M3 bottom app bar; the reference apps' message bar), not sticky. A short screen keeps its bar at the bottom. Implementation, no syntax. Replaces the sticky, negative-margin and box-shadow workaround.
- Audit round 2 (2026-12-09, ISKE-ASKS.md asks 9-13, TO REFINE LATER):
  - A list with a caption keeps its `|` parts at the end of the caption row (`## Blocks @S.BLOCKS L -- m | Reorder @move_toggle`), as an `e` header does: M3 list subheader with a trailing action. Implementation, no syntax.
  - Text in a split cell, a header's tools or a caption row isn't inset a second time.
  - A tree item leaves room for a drag handle only while it has one (trailing padding 24, M3 list item).
  - Targets: tappable text (a bar title) is padded to 48 tall, the switch's input reaches 48, chips' targets reach 48 (chip rows 16 apart, 8 above and below), compact headers sit on a 48 line, plain text buttons are 48 tall.
  - The `fl` bar's corner is 34, CornerFull at its one-row height of 68 (SearchBarTokens ContainerShape CornerFull); taller, it stays 34.
- Chat view and audit (2026-12-09, Gtex go on Spec Ops' ISKE-ASKS.md, TO REFINE LATER):
  - Section headers and captions in on-surface-variant, not primary (NavigationDrawerTokens HeadlineColor; primary for high emphasis only). Replaces 65a99cb's primary.
  - Every row, button, chip and icon button has a 48x48 touch target whatever its drawn size (Android accessibility, Compose minimumInteractiveComponentSize). Icon buttons keep their 48 square on the main screen.
  - An icon button with a style background is M3's filled icon button: a 40 round container inside the 48 target (FilledIconButtonTokens); the style's width and radius don't apply to it. Implementation, no syntax.
  - Icons: ⧉ content_copy, ❝ format_quote, ↗ open_in_new join the one-symbol icon table. The quoted text stays the button's accessible name.
  - A style ID alone on an expandable header (`#### @THINK_LABEL _hint -- ec`) makes it compact: the label and a small chevron inline (BodySmall, on-surface-variant), its `|` parts after it. Reason (anti-CMake): reuses the style ID alone (2026-12-07); no new name.
  - `e@DATA` starts open while DATA holds (as hd@DATA, m@DATA); a toggle still wins after that. Reason: the condition form; no new name.
  - Text in a styled button (b_prim's second line) at full opacity (WCAG 1.4.3: was 4.3:1).
  - The drawer footer's divider sits on its top edge.
  - Drawers: the default stays 360 wide (M3 NavigationDrawerTokens); `-- dfs` gives the full-screen drawer PP uses (Gtex 2026-12-09).
- Folder and chat list (2026-12-07, Gtex go on DIAGNOSIS "The folder and chat list", TO REFINE LATER):
  - A row's second line with `ae` (`#### @WHEN T_hint -- ae`) is trailing supporting text at the row's end (M3 ListTokens TrailingSupportingTextFont LabelSmall). Reason (anti-CMake): `ae` already means "at the end"; no new name.
  - `m@DATA` (as `hd@DATA`): the list shows handles and arrows only while the data holds (hold to drag works always, see Touch targets and hold to drag); `## Chats @LOOSE L -- m1 m@UI.SELECTING` shows handles in select mode only. Several m's must all hold, the number still names the drag group. Reason: reuses the condition form every condition modifier has; no new name.
  - An expandable that is itself a list's item (a folder in a list of folders) is a tree item: on-surface, its arrow first (› closed, ⌄ open), its rows indented 24. An expandable line on its own stays a section header. Implementation, no syntax.
  - Without the colour library, on-primary (tones 100/20), inverse-primary (80/40) and the secondary container pair (90/30, 10/90 at chroma 16, M3 tonal spot) take primary's hue, unless written.
- Polish pass (2026-12-07, Gtex go on Spec Ops' DIAGNOSIS.md, all TO REFINE LATER):
  - A style ID alone, `_error`, on a line with no letter (a tap row): `## Delete this chat _error @chat_delete` with `# error` / `color %error` in the style is an M3 list item in the error colour, so a delete needn't be a filled button. Reason (anti-CMake): generalizes the existing style ID (b_danger) to lines with no letter; no new name.
  - Text fields are the M3 filled text field by default (FilledTextFieldTokens: SurfaceContainerHighest, ExtraSmallTop 4, 1 on-surface-variant indicator, 2 primary focused, label inside as BodySmall, 56 high). Replaces Gtex's 2026-11-30 option D (underline) per DIAGNOSIS 15. `fl` on a growing box now gives this same field; on a one-line field it changes nothing; on a group it is still the rounded fill (the composer). No new name.
  - A filled bar stuck to the bottom (`-- ab fl`) floats 16 from the sides and bottom (M3 floating toolbar, HorizontalContainerExternalSpace Space200).
  - Bubbles (`bu`): corner 20 all round, no tail.
  - Bottom drawers are M3 bottom sheets: 28 top corners, at most 640 wide, a 32x4 on-surface-variant drag handle with 22 above and below (SheetBottomTokens, SheetDefaults).
  - Closing motion: the accelerate twin at most short4 200 ms (M3 exits: emphasized accelerate, 200 ms).
  - Switches: the selected track follows %primary unless %toggle-on is written (SwitchTokens SelectedTrackColor = Primary).
  - Without the colour library, the neutral roles you don't write keep their default tones (CIELAB L* = HCT tone) and take the hue of %neutral for that mode, else of %primary at 1/8 of its chroma (M3 fidelity), capped at chroma 6 (12 for the variant family). Light surface-container-high/-highest defaults fixed to tones 92/90.
- Add to a group `-- ad` (2026-12-07, Gtex go: Iske in plugins): a group whose name is already used replaces the earlier one (as before); with `-- ad` on its heading it adds its lines to the end of the earlier group instead (`# Chat sheet -- ad`). Lets a plugin add a row to a built-in screen without copying it. Reason (anti-CMake): the only way to extend a group from a second layout file; replacing alone forces a full copy that breaks when the built-in group changes. TO REFINE LATER.
- Pictures (2026-12-12, Spec Ops for PP character cards; Gtex "they will need icons"). TO REFINE LATER, NOT TESTED ON A PHONE.
  - `i@DATA` / `i$value` whose value is a picture's address (data:image, http(s), file:, content:, blob:) draws the picture round (M3 avatar): 40 as a list item's leading element (ListTokens LeadingAvatarSize 40), 24 on a group's caption or an `e` header (captions now take `i` too), 24 in an icon button (in place of its symbol; the symbol stays when the value is empty). Any other value keeps the named icon or letter; the letter also shows when the picture fails to load.
  - An `I` line whose text is a picture's address draws it at the style's width (default: the screen's, less 16 a side), square, M3 large shape 28; no text.
  - Reason (anti-CMake): no new name; `i@` and `I` were placeholders for exactly this.
- Slider = a range alone (2026-12-13, Gtex: "Maybe just use the range?"): `## UI scale 60,200 :: @LOOK.SCALE`. The letter `s` is gone (free for a new use, Gtex to decide); `s 60,200` and a bare `s` no longer make a slider. Reason (anti-CMake): removes a letter; the range already said it. Breaking (allowed before 1.0).
- Page busy, growing fields, Markdown blocks, grids (2026-12-13, Gtex go via Spec Ops). TO REFINE LATER, NOT TESTED ON A PHONE.
  - Busy: `bd@X` on a page's `#` heading (screen, drawer or panel): while X is `busy` (or yes), an M3 linear progress indicator, indeterminate, runs across the page's top (LinearProgressIndicatorTokens track 4, primary on secondary-container; Compose 1750 ms). It lies over the content, nothing moves. App-wide: `env.busy` (the mount's `busy(on)`) runs the same bar on the top-most open page (the last pop-up, else the screen), wherever the work came from. Reason (anti-CMake): refines `bd` (its `busy` state word), no new name.
  - A plain `t` is an M3 filled multi-line text field: the title is its label, it grows with the text up to 8 lines, then scrolls; a ⤢ at its top end opens it full screen (an editor page: ‹ and the label on top, the box filling the rest, as bare `ml`); back closes it. `t -- sr` and `t -- ml N` are unchanged. Was: one line. Reason: no new name; the default changes (Gtex: "Why are the default text fields not expandable?").
  - Markdown in `T`: code blocks get a bar with their language and a Copy text button (a `copy` effect with the block's text; the app copies, or the DOM wrapper does when the app takes no effects), monospace, scroll across; tables get the M3 data table look (header row on surface-container, outline-variant lines, a box that scrolls across); quotes, rules, task lists and strikethrough are styled. Implementation only.
  - Scroll and grids (A4b, CONFIRMED 2026-11-25; spelling Gtex 2026-12-13: `s` = scroll, scroll is the default): `L -- sv` = one column down (as with nothing); `L -- sh` = one row across that scrolls sideways (snaps to cards, cards 160 wide); a grid scrolls both ways, as many columns of at least 160 as the width fits, and the letter order is the fill order: `L -- shv` fills across first (row by row), `L -- svh` down first (column by column). Rows across and in grids are M3 filled cards (surface-container-highest, shape 12), 8 apart; a row's picture is 56. Drag to move in grids and across lists still measures up/down only (limit).
- Your persona over your bubble (2026-12-12, Spec Ops for PP D50): in a `pl` list, a bubble group's caption shows when its line has an icon (`### @YOU -- i@YOU_PICTURE` with a picture or a letter), at the end over the bubble, name then avatar (the reply's caption mirrored); with no icon it stays hidden as before. A letter on a caption is the same round 24 avatar as a picture there (pictures on captions and `e` headers are now 24, were the line height). Reason (anti-CMake): no new name. TO REFINE LATER.
- Section titles and the dropdown menu (2026-12-12, Spec Ops for Gtex's phone notes: "titles need to look cleaner instead of like a button", "changing profile should happen in the quick menu directly (drop down)"). TO REFINE LATER, NOT TESTED ON A PHONE.
  - An `e` / `ec` header is an M3 list subheader in every context: no item container, in grouped lists too; the 48 target and the chevron stay; the rows under it keep their own look.
  - `-- cd` is an M3 exposed dropdown menu: tapping the field opens a menu under it (as wide as the field; MenuTokens: surface-container, corner 4, elevation 2, items 48), the picked choice marked (secondary-container); a pick closes it, and so does a tap outside. Lines under a `cd` list with their own tap (`### New profile @profile_new`) are menu actions, after a divider at the end; they close the menu too. Was: the choices opened inline as a radio list. Reason (anti-CMake): no new name; `cd` already meant dropdown.
- Toggles with a tap (2026-12-12, Spec Ops for PP card screens): `x @ON @fn` (or `>`) shows its switch live, not read only; a tap on the switch runs the row's tap once and the switch follows the data (the function makes the change, for data with no write path such as a plugin's). `x @ON` and `x :: @ON` are unchanged. Reason (anti-CMake): no new name; the tap a toggle row already had now also reaches its switch. TO REFINE LATER.
- Empty icon data (2026-12-12, Spec Ops for PP D35: a reply header shows the card picture only when the chat has a card): `i@DATA` / `i$value` whose value is empty, null or false draws no icon (was: the label's first letter). A letter or a picture address works as before; `i@./name` is unchanged. Reason (anti-CMake): generalizes `i@` (data decides whether there is an icon), no new name. TO REFINE LATER.
- `-- ad<n>` (2026-12-12, Spec Ops: a card's part of Quick edit goes first): adds the group's lines before the existing group's line n; `ad1` = at the start, bare `ad` = at the end as before. Reason (anti-CMake): the number form m1/m2 already use; no new name.
- Passed-in values as modifier sources (2026-12-11, Spec Ops for PP D30): inside a reusable piece a condition or badge modifier may read a `$value` wherever it reads `@DATA`: `ht$picked`, `hd$picked-`, `of$x-v`, `bd$count`, `e$open`, `m$moving`. Same rules as @. Reason (anti-CMake): generalizes $ params (A4h) to modifiers; no new name. TO REFINE LATER.
- Folder headers and trailing controls (2026-12-11, Spec Ops for PP D30, Gtex go). TO REFINE LATER, NOT TESTED ON A PHONE.
  - Tools after `|` on an `e` header are tappable (the header's own 48 target no longer covers them).
  - A `U hold` / `rclick` / `hover` line among an `e` header's children attaches to the header, open or closed, as on a row; in an `m` list a hold released without moving runs it.
  - `ht@X` on an `e` header marks the header (not its open rows).
  - An icon button second line with `ae` is the row's one trailing control (M3 list item trailing icon, on-surface-variant, 48 target); `hd` conditions apply, so `@WHEN T -- ae hd@PICKED` then `✎ @edit -- ae hd@PICKED-` swaps the time for ✎. Plain second lines now honour `hd` too (they skipped it).
  - Reason (anti-CMake): no new name; U, ht and ae now mean the same on an `e` header and a row's second line as they already did elsewhere.
- `pl` list spacing (2026-12-11, Spec Ops for PP D33, implementation only): the top-level groups inside one item of a `pl` list get the same 16 dp between them as items do (a turn drawn as one item: your message, then the reply). Nested groups and a plain text line before a group keep 0. Reason (anti-CMake): generalizes the item spacing rule, no new name. TO REFINE LATER.
- Off `-- of` (2026-12-11, Gtex go via Spec Ops: a reply being written shows all its parts at once, the not-yet-usable ones off, so it reads as one screen that loads, not two screens swapping). TO REFINE LATER, NOT TESTED ON A PHONE.
  - `of` on any line or `|` part shows it off (M3 disabled): content at 38% opacity, the container stays, no state layer, not tappable, `aria-disabled`; same element and size, so nothing moves when it turns on. Same conditions as `hd`/`ht`: `of` always, `of@X` while X is set, `of@X-` while X is empty, `of@X-v` while X equals v; several must all hold.
  - The impl drops the line's taps and changes (a field or toggle becomes read-only) and `act` refuses a tap that names an off line, whoever sends it; tooltip mode still explains it.
  - Replaces the move arrows' own disabled look (one rule for both). Reason (anti-CMake): the condition form every condition modifier has; one generalized disabled state instead of per-control ones.
- Touch targets and hold to drag (2026-12-09, Gtex go on Spec Ops' batch). TO REFINE LATER, NOT TESTED ON A PHONE.
  - Every control's touch target is a fixed 48 px whatever the UI scale (`--tgt`, M3 minimum target 48 dp; Compose minimumInteractiveComponentSize), while the drawn control keeps scaling. Small controls side by side (icon buttons, chips, switches, text buttons in a split) reserve the space the way Compose does: the layout box is at least 48, the visual stays its scaled size. Hit-tested at scale 70: no target under 48 in the chat, Chats drawer, Quick edit and 11 sheets. Implementation only, no syntax.
  - Any `m` list lifts a row on press and hold (`gestures.hold`, 500 ms, Android long-press drag): moving after that drags it, no handle needed; a haptic tick where the device has one. Letting go without moving runs the row's own hold action (its first line's `U hold`, else its tooltip). Moving more than 8 px before the lift is a scroll. `m@DATA` now governs only the handles and arrows (WCAG 2.5.7: the one-tap way stays in the mode). Reason (anti-CMake): no new name; the hold gesture and the drag already existed, this joins them.
- Row icons by name (2026-11-30, implementation, no syntax): `i@./folder` and other plain names (folder, settings, file, files, attach, help, search, chat, key, palette, plugin) draw the Material Symbol, 24 and on-surface-variant with no container (M3 list item leading icon, ListTokens LeadingIconSize 24). Unknown names keep the letter tile. Reason (anti-CMake): generalizes the existing `i@` icon, no new letter.

### A0b. Scope (Gtex 2026-11-28)
Iske handles ALL PP UI and UI animation: every screen including the chat screen and message bar, toasts, banners and overlays. This replaces the earlier "every screen except chat and message bar" idea (B3/B6).

### A5p. Motion (CONFIRMED by Gtex 2026-11-28)
- Every part animates by M3's motion defaults. The style file can change parameters (speeds, curves, some default motions) and define new named animations.
- The layout picks a named animation with `!`: `!anim>` plays when the part opens or appears, `!anim<` when it closes or leaves (both on the same side, for consistency), plain `!anim` replaces the part's default motion. Style-file syntax (CONFIRMED by Gtex 2026-11-28, built in playground v62):
  ```
  motion standard          // M3 scheme: standard or expressive (picks the spring numbers)
  motion-speed 100         // % of normal speed, 0 = no motion
  !rise                    // a named animation
  from y 24 fade 0         // x, y, slide, scale, fade, turn
  to y 0 fade 1
  time medium2             // M3 duration token (short1..extra-long4) or ms
  ease emphasized-decelerate  // M3 easing token, four numbers, or spring fast|default|slow
  ```
  Built-ins `drawer` (slide in from its side, medium4), `panel` (scale .9 + fade, medium2) and `expand` (y -8 + fade, medium1); defining one of these names replaces that default. Closing plays the animation backwards with the matching accelerate easing. A line with `!anim>` animates when it appears (e.g. un-hidden by `hd`), `!anim<` leaves a copy in place that animates out.
- Renderer = a separate library (Gtex 2026-11-28): the Iske renderer is its own library that PP and other apps (Marginal, Tint...) use, not part of PP. App code supplies data and functions; the library draws, animates and handles input. It is framework-agnostic JS, with thin wrappers per host or framework (e.g. Preact, PP host) (Gtex 2026-11-28).

### A5q. Toast and banner (letters OK'd by Gtex 2026-11-28, built in playground v64)
- Both are heading mods on a panel, opened with `>>` (or by app code), like `-- d` makes a drawer. Neither dims nor blocks the screen.
- A toast's or banner's heading can read data like a row's label: `# Toast @TOAST.TEXT -- ts` shows TOAST.TEXT (generalizes the heading-is-the-message rule; 2026-11-30).
- `# Chat deleted -- ts` = toast (M3 snackbar, Compose SnackbarTokens): bottom, inverse-surface, corner 4, 48 high, padding 16/14, BodyMedium, buttons LabelLarge in inverse-primary, max 600 wide; one at a time. Time: `ts4` = 4 s; no number = 4 s (SnackbarDuration.Short), or stays until tapped when it has a button (Compose: Indefinite with an action). Motion: scale 0.8 + fade on the fast spring (built-in `toast`).
- `# Safe mode -- bn` = banner: under the top bar, pushes the screen down, stays until a button is tapped. Heading = title, text lines = message, buttons on the right. M3 (Compose) has no banner component, so its look (surface-container-high, divider under, primary text buttons) is ours. Motion: built-in `banner` (y -16 + fade, medium2).
- A tap on any button in either one runs it and closes it.

### A5r. Indents instead of # (Gtex 2026-11-28, built in playground v65)
- A layout may use indentation instead of `#`: column 0 = `#`, each step in = one more `#`. The step is whatever the first indented line uses (2 spaces, 4, a tab). A line off the step gets a warning.
- One style per file for now; a file that mixes `#` lines and indented lines gets a warning.
- Conversion both ways (playground button "Use indents" / "Use #"); a comment takes the indent of the line after it. All examples round-trip unchanged.

### A5s. Tooltips (Gtex 2026-11-28, built in playground v66)
- The quoted text at the end of a line (A4j, was "help text") is now called its **tooltip**.
- Iske shows it as an M3 plain tooltip (PlainTooltipTokens: inverse-surface, BodySmall, corner 4, padding 8/4, 40x24 min, 200 max wide, 4 above the line): on mouse hover, or on press and hold, gone after 1500 ms (BasicTooltipDefaults.TooltipDuration). If the line has its own `U hold`, hold does that instead.
- **Tooltip mode** is a library call, not syntax and not a reserved name: `iske.tooltips(on)`. While on, a tap on any line shows its M3 rich tooltip (RichTooltipTokens: surface-container, corner 12, padding 16, TitleSmall name, BodyMedium text, "Do it" action that runs the line) instead of acting; drags and holds do nothing.
- PP's "?" help mode is PP's own feature built on that call: `? @help` in the layout, PP's `help()` calls `iske.tooltips(true)` and draws its own bar and Done button. Iske itself stays standard (M3 has tooltips, not a help mode; the old pattern is Windows "What's This?").
- Playground: the "Tooltip mode" button stands in for PP's `help()`.

### A5t. Guides (Gtex 2026-11-28, built in playground v67)
- `# Quick start -- gd` makes a block a guide; open it with `>> Quick start` (or `iske.guide('Quick start')` from app code). `~` stays reserved for custom syntax (Gtex).
- Each `##` line is a step. `## Enter sends > Settings` lights the line called "Enter sends" on the Settings screen (name matching, as in `Delete > Confirm`). Card text = the step's quoted text, else that line's own tooltip. A step without `>` is a plain card, nothing lit. Lines under a step are extra buttons. Skip guide, Back and Next/Done come by default.
- Lit line: a ring plus dim around it (a look only); taps are blocked by identity (only the lit line and the card take taps), per PP's spotlight rule. Scrolled into view once per step; the card moves to the top when the line is in the lower half. Line not on screen: nothing dimmed or blocked, card says so and offers "Take me there" (the `>` screen) and Skip step. Esc ends the guide.
- Card look reuses the M3 rich tooltip (surface-container, corner 12, TitleSmall, BodyMedium, primary text buttons); M3 has no guide/spotlight component.
- Logic-heavy guides (wait until something happens) stay in app code.
- Motion (v68): tooltips and guide cards use M3's tooltip motion (Tooltip.kt: scale 0.8 to 1 on the fast spatial spring, fade on fast effects), built-in `tooltip`; the dim fades (built-in `spot`). Both play backwards on close; overridable in the style file like any built-in.

### A5u. Density (Gtex 2026-11-28, built in playground v69)
- Style file line `density 0` (default) to `density -4`. Each step takes 4 off the heights of rows, bars, fields and buttons; row padding shrinks with it. Source: Material density system (material-components-web mdc-density: `$interval: 4px`; list one-line tall row 56 default, 40 minimum = -4). Compose M3 has no density setting, only the 48 touch minimum (LocalMinimumInteractiveComponentSize).
- Fixed on the way: rows with 3 lines of text were squeezed below their content height (flex shrink); rows now never shrink.

### A5v. Markdown (Gtex 2026-11-28, built in playground v71)
- `T` text is Markdown, always on. `-- nm` (no Markdown) turns it off for that line (letter proposed by Prism with the build).
- One plain line stays inline (bold, italic, code, links); a newline or a block mark (`#`, `-`, `*`, `>`, `1.`, ```` ``` ````) gives blocks (headings, lists, quotes, code blocks).
- Library: marked 12.0.2 + DOMPurify 3.1.6 behind one wrapper (`textNode`); output is always sanitised (site replies are untrusted). Without the libraries it falls back to **bold** only.
- Row titles and second lines keep the old `**word**` highlight (Find hits), not full Markdown.
- LATER (Gtex): Obsidian-style live Markdown editing inside the text box, as an option or plugin.

### A5w. Chat looks (TRY, Gtex "we can try" 2026-11-28, built in playground v72) **[TO REFINE LATER: not properly reviewed, rushed for the release (Gtex 2026-11-29)]**
Research: M3 has no chat component. Google's M3 sample Jetchat (compose-samples) and web chat design systems agree: your message = bubble on the right, AI reply = full-width plain text, composer = growing box with its buttons on a row under the text. Letters proposed by Prism, TRY:
- `pl` on a list: plain look. No cards or row backgrounds, 16 between messages, captions small (12, on-surface-variant), buttons become small text buttons (40 high, primary) and 40 icon buttons; expandable headers become a quiet 32-high line.
- `bu` on a line: a bubble (Jetchat "me": corner 20, top-right 4, padding 16/12), on the right, max 80% wide, surface-container-high. A message group holding a bubble hides its caption.
- ~~`cp`~~ replaced by `fl` (2026-11-30, Gtex). `fl` = **fill**: a rounded surface (surface-container-high) and no border, on any line. On a field (`t`, `d`): corner 16, no underline (Gtex's option C). On a group: corner 28 with the field and buttons inside, the field drawn bare, and a `|` row of buttons puts the first left and the rest right (what `cp` did for the message bar: `## Bar -- ab fl`).
- Text fields by default (Gtex 2026-11-30, option D): a single underline (outline-variant, 2 primary when focused), no box. Was M3 outlined. `-- fl` gives the filled look instead. Previews: /mnt/project-files/promptpipe/iske/text-field-options.png. NOT TESTED on the phone, up for refinement.
- `ml` / `ml N` on `t`: a text box that grows from 1 line up to N lines (4 by default, as in Jetchat), then scrolls. Title = placeholder. Caret and focus survive redraws.
- New icon glyphs: `◂` chevron_left, `▸` chevron_right, `⊕` add_circle, `⤢` open_in_full, `■` stop.
- Draft: iske/try-chat.layout (+ .data.json). Still open: header crowding (group name "Chat" takes space), long-message tuck, follow-bottom + Jump to latest.
- LATER (Gtex 2026-11-28): turn the chat looks into native Iske features instead of a chat-only hack per element. Fine as they are for this release.
- Top bar (v74, matching the wireframe + current app: burger, chat title, site pill, Find, ?): `# Chat -- hd | ☰ > Chats | @TITLE T >> Chat sheet | @SITE_PILL C >> Site menu | 🔍 > Find | ? @help`. Renderer: `hd` on a screen heading keeps its name out of the bar; a `T` with `>` or `@fn` is tappable; bar parts shrink (title cut with …, pill cut with …). Icon size: M3 48 touch area (CONFIRMED by Gtex 2026-11-28), ring drawn at 34.
- Find ring + round pill (v75, CONFIRMED by Gtex 2026-11-28: likes Find's round accent ring; pill stays in the top bar, not the composer). New style prop `ring %colour` = a 34 round outline around the icon. Styles `# find` (ring %primary) and `# pill` (radius 999), used as `🔍 b_find > Find` and `@SITE_PILL C_pill >> Site menu`. Chips now take styles. Research 2026-11-28: no vendor sets a picker shape; ChatGPT top dropdown, Gemini/Perplexity in the composer.

## Rule: no feature without replacing one (Gtex 2026-11-29, anti-CMake)
Every new Iske feature must **replace or generalize an existing one**, or come with a **written reason here** why it can't. Breaking changes are allowed until 1.0. The chat hacks (`pl`, `bu`, `cp`, `ml6`...) get generalized soon after this release (`cp` done: now the general `fl`).

Features added during the full PP screen move (2026-11-29), with their reasons:
- **Controlled mode** (`env.controlled`; go/back/Esc emit a `nav` effect; the app answers `{t:'nav', page, stack, pops, banners, toast}`). Generalizes go/back rather than adding a new navigation: same `>` and `<` lines, only who keeps "where you are" changes. Reason: an app with its own State (PP) must be the single source of truth, or Back, deep links and Iske disagree.
- **Data caption on a dropdown** (`:: @X -- cd` shows the picked value from data). Generalizes the existing caption (no new syntax): the caption now fills data refs like any title.
- **`hd` on a pop-up group hides its title bar.** Reuses `hd` (no new name); a group with its own header row needed it.
- **Mount `last` getter** (wrapper API, not syntax): the app reads the last view's lists to map a row move back to its data. No layout change.
None of these add a new name to the language.

## Eval and potential revision (Gtex 2026-11-28)
**Gtex 2026-11-29: everything from A5w on (all the chat-screen work and after) is TO REFINE LATER and not properly reviewed; it was rushed to reach the release.**
Every NEW name (not a reuse of an existing one) is filed here for evaluation and possible renaming after this release, together with turning the chat mods into native Iske features. Reuses (like `ec` on a T, `ab` on a list) are not listed.
- `pl` plain list, `bu` bubble, `ml N` growing text box (A5w); `cp` composer became the general `fl` fill (2026-11-30)
- style prop `ring`, styles `# find` / `# pill` (b_find, C_pill) (v75)
- `bd@DATA` badge / status dot, roles `%ok` and `%warn`, state words ready/busy/off/none/idle (A5x, v76; idle v80)
- style `# muted` (C_muted: chat tags under a reply, %outline) (v81)
- data `SITE_LIST` (renamed from SITES, which clashed with Settings' SITES in the app example)
- `of` / `of@DATA` off (disabled) line or part (2026-12-11)
- `sh` scroll horizontal, `sv` scroll vertical, `shv` / `svh` grid filling across / down first, on L (2026-12-13; s = scroll, Gtex)
- `~name` custom element and tree type `custom`, wrapper option `custom` (A4o, 2026-12-14, for Reel)
- icon symbols `↶` undo, `↷` redo, `⏸` pause, `⏮` `⏭` skip, `◆` key (diamond), `▦` grid, `▤` timeline, `🗑` delete, `🖼` image, `💬` subtitles, `♪` music; named icons `i@./image`, `layers`, `subtitles`, `music`, `camera`, `movie` (2026-12-14, for Reel; table entries, no new syntax)
- icon symbols `✥` move (open_with), `−` remove, `⇄` swap, `⛶` fit, `←` `→` arrows, `⇪` share (2026-12-18, for Reel: place sheet, timeline zoom, replace file, board order, export; table entries, no new syntax)

## A5x. Badge `bd@DATA` [CONFIRMED by Gtex 2026-11-28, v76] **[TO REFINE LATER: not properly reviewed, rushed for the release (Gtex 2026-11-29)]**
One modifier for status dots and notification dots (Gtex: only if it covers notifications too). Reads data like hd/ht:
- `true` = M3 small badge, 6 dp, %error, on the corner (BadgeTokens Size 6, Color Error).
- a number = M3 large badge, 16 dp high, LabelSmall %on-error on %error (BadgeTokens LargeSize 16).
- `ready` / `busy` / `off` / `none` = status dot before the label: %ok green, %primary pulsing, %warn amber, %error (current app's site pill states). New roles %ok, %warn.
- empty / false = nothing.
Several on one line are fine: `@SITE_PILL C_pill >> Site menu -- bd@SITE_STATE bd@SITE_UPDATE`, `☰ > Chats -- bd@UNREAD`.
Renderer: top bar title keeps at least 48 so the pill shrinks first (SE 320).

## A5y. Long-message tuck = `ec` on a T [built v77, from Gtex "search and implement" 2026-11-28] **[TO REFINE LATER: not properly reviewed, rushed for the release (Gtex 2026-11-29)]**
Refines the existing `ec` (collapsed) instead of a new letter. `#### @TEXT T -- bu ec`: a text over 600 characters or over 8 lines shows 6 lines fading out (mask, as in the current app) and a "Show more ⌄" / "Show less ⌃" line under it (on-surface-variant, 13). `ecN` shows N lines (long = over N + 2). Shorter texts look normal. Full text stays in the page; button has aria-expanded; open state kept across redraws. Basis: PP SPEC "Long messages" + app isLongText; pattern sources: Primer truncation, Dynatrace ExpandableText, SAP Fiori expandable text.

## A5z. Follow the bottom = `ab` on a list [built v78, Gtex "go on" 2026-11-28] **[TO REFINE LATER: not properly reviewed, rushed for the release (Gtex 2026-11-29)]**
Reuses `ab` (keep at the bottom): on an `L` it means the list keeps to its newest end, like the PP chat. `## @MESSAGES L -- pl ab`. Numbers from the current app (ui.js nearBottom/jumpButton): follows new rows only when you were under 80 px from the bottom; scrolled up over 60 px shows a "Jump to latest ↓" pill above the stuck bar; rows added while up show "N new ↓" (primary colour) and tapping goes to the first new row. Opening the screen starts at the bottom. Jetchat (M3 sample) does the same with a 56 dp threshold.

## A6. Chat screen in the PP app + Site view [v79/v80, Gtex "go ahead" 2026-11-28] **[TO REFINE LATER: not properly reviewed, rushed for the release (Gtex 2026-11-29)]**
- PP app example now uses the TRY 2 chat screen (try-chat.layout) instead of the placeholder. Fixes found on the way: mods must come after the nav (`@SITE_PILL C_pill >> Site menu -- bd@...`); a chip line with > or @fn makes data chips taps; Site menu = `## @SITE_LIST L x :: @CHAT.SITE -- c`.
- Site view (PP SPEC "Site view" + app siteview.js), opened from Site menu "Open the site page": header `# Site view -- hd | @SV.TITLE T | @SV.PILL C_pill >> Site menu`; page tabs `## @PAGES L x :: @SV.PAGE -- ct` with `### @NAME -- bd@STATE` (data tabs now take per-tab badges); address `t` + reload + new tab; "Linked to chat" + Open chat, or "Import this chat"; placeholder for the page hole. States: replying = busy, ready, idle (new word, %outline).
- Gaps: close (✕) on a linked tab; "+" at the end of the tab row; tabs wrap long names (M3 scrollable tabs not built); captions can't mix text and @DATA ("AI page · @SITE" needs a full data string).

## A7. Chat sheet sub-screens and look fixes [v81, Gtex "do both" 2026-11-28] **[TO REFINE LATER: not properly reviewed, rushed for the release (Gtex 2026-11-29)]**
- Chat sheet follows the wireframe: name row (opens Rename, sub "Rename"), Tags, Actions (Copy, Share or export…, Pin to top, Move to folder… with where it is, Sub-chats), Versions and branches, History ("Saved 02:21 · N messages").
- New screens: Rename (M3 dialog: field, Cancel / Save), Move to (pick one + New folder…), Sub-chats, History (this chat's commits), Full text (what was sent, plain text, line breaks kept). PP app example now has no "no group named" warnings.
- Looks (Mirror 2026-11-24 list): reply foot is ONE row (`#### ⋯ -- ec | arrows | @TIME T_hint`), opened it shows actions, the reply's tags, the chat's tags muted (C_muted), Add tag; Quick edit has one Edit pill in its title row (`Edit b_pill >> Edit profile`); drawer footer has a divider line; Find hint was already there. Globe icon: not in Iske (PP app's action row only).
- Renderer: plain (`nm`) text keeps line breaks.
- Gaps: ~~"⋯" is a text dot row~~ (v83: drawn as Material more_horiz); "+ tag" can't be written (a + starts modifiers), so it reads "Add tag".

## A8. Tab row parts, scrollable tabs [v83/v84, Gtex "yes" 2026-11-29] **[TO REFINE LATER: not properly reviewed, rushed for the release (Gtex 2026-11-29)]**
Reuses "|" (parts after an expandable header already sit in its header row). No new names.
- A part after "|" on a tab list line sits at the END of the tab row: `## @PAGES L x :: @SV.PAGE -- ct | ⊕ @new_tab`.
- A part after "|" on the tab line sits INSIDE each tab: `### @NAME -- bd@STATE | ✕ @close_tab -- hd@LINKED-` (the ✕ shows on linked tabs only). Tapping it runs its action, not the tab.
- Tabs that don't fit side by side scroll (M3 scrollable tab row, Compose TabRowDefaults: 52 dp start edge, 90 dp minimum tab); the picked tab is kept in view; the end part stays visible.
- Same for pick-one chips (`C -- c`).

## A9. Welcome screens, captions, conformance tests, Pages site [2026-11-29] **[TO REFINE LATER: NOT TESTED, rushed for the release (Gtex 2026-11-29)]**
- Welcome and log in (PP UI SPEC "Welcome and log in"): `examples/pp/welcome.layout`. A `#` heading with `-- hd` and no bar parts is a full screen with no top bar. No new names.
- Titles fill `@DATA` words in place (`AI page · @SITE T`), as list captions already did.
- `test/`: shared conformance cases (layout, data, actions, expected tree); `node test/run.mjs` (`--update` rewrites the expected trees).
- GitHub Pages site (`docs/`, built by `playground/build.mjs site`): the playground plus a six-step tutorial (lines, arrows, data, lists, modifiers, functions) and a vocabulary sheet that stays visible (a side column on wide screens, a bar fixed at the bottom on phones).
- Implementation (no syntax): a tap that runs `@function` inside a data list now tells the app which item (`at`: the item's data path, in the `run` effect); inside a reusable piece it is the item the piece stands for. Needed by PP's Chats drawer.
- PP preview: PromptPipe's chat screen and Chats drawer in Iske (`promptpipe-plugins/runtime-screen/iske-screen.layout`, Settings › Look › "Iske screen", off by default), through `wrappers/js/preact` (`dist/iske-preact.js`). Gaps: drag to move chats, folders' open state from the app, Material icons (no font offline, the symbols show), the title truncates beside the site pill.
- Implementation (no syntax), for apps that keep their own screen stack (PP's sheets): `env.controlled` makes `>`, `>>`, `<` and Esc only tell the app (a `nav` effect with the nav and label); the app answers with a `{ t: 'nav', page, stack, pops, banners, toast }` action that sets where Iske is.
