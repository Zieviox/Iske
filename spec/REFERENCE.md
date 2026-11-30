# Iske quick reference (draft, 2026-11-25)

Only what Gtex confirmed, plus items marked *to try*. Full rules: `SPEC.md`.

## Line shape

```
# Group                      a group (one # per level); first top-level group = start screen
## Title letters -- modifiers title first, then letters, then modifiers after `--` (`+` is the old spelling; a keyboard's — or – counts when only modifiers follow)
// comment                   ignored
```

## Letters

| CAPS = structure | |
|---|---|
| `L` | list (direction: down, across, grid; spelling later) |
| `T` | text |
| `I` | image |

| lowercase = input | |
|---|---|
| `b` | button |
| `t` | text field |
| `x` | toggle |
| `s` | slider |
| `d` | date |

- Letters after `L` pass down to the children: `Menu L b`.
- Letters before `L` (or with no `L`) belong to the line itself.
- Style by ID from the style sheet: `b12`, `b_black`.

## Taps

| Syntax | Meaning |
|---|---|
| `Title >` | switch to the group with the same name |
| `Title > Group` | switch to Group |
| `Title >>` / `Title >> Group` | pop the group up |
| `Title <` | go back |
| `Title @function` | run a function (lowercase, one word, no spaces) |

The arrow or `@function` makes the line a button.

## Data

| Syntax | Meaning |
|---|---|
| `@DATA` | data (CAPS): text, number, yes/no, arrays, structs |
| `@PROFILE.NAME` | a field, by dotted path |
| `@NAME` inside a repeated list | the current item's field (auto-detected) |
| `@./file` | a file path |
| `@BLOCKS L` | a list that repeats once per item |
| `@NAME x @ON` | title from data, toggle shows ON (read only) |
| `x : @ON` | the control writes into ON |
| `x :: @ON` | both ways |

Title data sits before the letter, value data after it (*to try*).

## Help text

```
### Text file @text_file "Puts a file's text in the box"
```

A quoted text at the end of the line. `' '` works too. Help from a value: `/ $help` (*to try*).

## Modifiers (after `--`, separated by spaces)

| Letter | Meaning |
|---|---|
| `c` | pick one (on a list of toggles) |
| `m` | rows can move (*to try*) |
| `k` | select mode (*to try*) |
| `p` | panel, can close, starts open (*to try*) |
| `pc` | panel, starts closed (*to try*) |
| `i@source` | icon or image: `i@./file`, `i@ICON` (*to try*) |
| `$value` | help text from a value (*to try*) |

## Reusable pieces

```
# Block $name $on $help
## $name x :: $on / $help i@./block

## @BLOCKS L / m k
### Block @NAME @ON @HELP
```

`$` marks a value passed in. The piece declares its values on its heading line, and a use gives them in the same order.

## Second line

A text child: `#### Put its text in the box T`.

## Style file

```
@primary #2457d6 #aec6ff          colour role: light, then dark
12 bg:secondary-container round:20 a style, used as b12
black bg:#222222 fg:#ffffff        used as b_black
```

Props: `bg fg weight w m gap size align round`.

## Not decided yet

Pop-up look (box, sheet, menu). `L` direction and scroll or fit spelling. What `:` means as a function return type. Modifiers to turn off captions and the top bar. Toast, banner, drawer, badges.
