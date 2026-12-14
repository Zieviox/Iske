package iske_clay

import "core:fmt"
import clay "clay"
import iske "../../../impl/odin"

// Groups, folds, splits, lists, tabs, chips, dropdowns, fields, custom
// elements and dividers.

// cap_layout: a caption: TitleSmall (14/20, 500) in on-surface-variant, 16
// above and 4 below (M3 list subheader; NavigationDrawerTokens HeadlineColor).
cap_layout :: proc(u: ^Ui, cap: string, inset: bool) {
	if cap == "" {
		return
	}
	if clay.UI()({layout = {sizing = {grow(), fit()}, padding = pad(u, side(u, inset), side(u, inset), 16, 4)}}) {
		text_put(u, cap, LABEL, colour_get(u, "on-surface-variant"))
	}
}

group_layout :: proc(u: ^Ui, v: iske.Value, inset: bool) {
	if clay.UI()({layout = {sizing = {grow(), fit()}, layoutDirection = .TopToBottom}}) {
		cap_layout(u, str(v, "cap"), inset)
		column_layout(u, list(v, "kids"), inset)
	}
}

// expand_layout: M3 expandable list item: its header row folds its rows.
expand_layout :: proc(u: ^Ui, v: iske.Value, inset: bool) {
	if clay.UI()({layout = {sizing = {grow(), fit()}, layoutDirection = .TopToBottom}}) {
		head_layout(u, v, str(v, "label"), iske.truthy(field(v, "open")), field(v, "toggle"), list(v, "tools"), inset)
		column_layout(u, list(v, "kids"), inset)
	}
}

// head_layout: a fold's header: its label, its tools, and ⌃ or ⌄.
head_layout :: proc(u: ^Ui, v: iske.Value, label: string, open: bool, toggle: iske.Value, tools: iske.List, inset: bool) {
	k := fmt.aprintf("%s|head", str(v, "k"))
	id := hit_add(u, k, toggle)
	layout := clay.LayoutConfig {
		sizing = {grow(), fit(dp(u, 56))},
		padding = pad(u, side(u, inset) + 16, side(u, inset) + 16, 10, 10),
		childGap = dp16(u, 16),
		childAlignment = {y = .Center},
	}
	if clay.UI(id)({layout = layout}) {
		if clay.UI()({layout = {sizing = {grow(), fit()}}}) {
			text_put(u, label, BODY, colour_get(u, "on-surface"))
		}
		for t in tools {
			node_layout(u, t, {})
		}
		text_put(u, "expand_less" if open else "expand_more", ICON, colour_get(u, "on-surface-variant"))
	}
}

// split_layout: "A | B" side by side, 8 apart; filling parts share the rest.
split_layout :: proc(u: ^Ui, v: iske.Value, inset: bool) {
	layout := clay.LayoutConfig {
		sizing = {grow(), fit()},
		padding = pad(u, side(u, inset), side(u, inset), 0, 0),
		childGap = dp16(u, 8),
		childAlignment = {y = .Center},
	}
	if clay.UI()({layout = layout}) {
		for cell in list(v, "cells") {
			fill := iske.truthy(field(cell, "fill"))
			if clay.UI()({layout = {sizing = {grow() if fill else fit(), fit()}, layoutDirection = .TopToBottom, childAlignment = {y = .Center}}}) {
				node_layout(u, field(cell, "node"), {})
			}
		}
	}
}

// list_layout: a caption and the rows; "-- sh" scrolls across.
list_layout :: proc(u: ^Ui, v: iske.Value, inset: bool) {
	if head := field(v, "head"); head != nil {
		head_layout(u, v, str(head, "label"), iske.truthy(field(head, "open")), field(head, "toggle"), list(head, "tools"), inset)
	} else {
		cap_layout(u, str(v, "cap"), inset)
	}
	rows := list(v, "rows")
	across := str(v, "flow") != ""
	layout := clay.LayoutConfig{sizing = {grow(), fit()}, layoutDirection = .LeftToRight if across else .TopToBottom}
	if across {
		layout.childGap = dp16(u, 8)
		layout.padding = pad(u, side(u, inset), side(u, inset), 0, 0)
	}
	if clay.UI(clay.ID(str(v, "k")))({layout = layout, clip = {horizontal = across, childOffset = clay.GetScrollOffset()}}) {
		for r, i in rows {
			list_row_layout(u, r, list_seg(u, len(rows), i, inset && !across), inset && !across)
		}
	}
}

list_seg :: proc(u: ^Ui, n, i: int, on: bool) -> Seg {
	return {on && u.app.sizing.grouped, i == 0, i == n - 1}
}

// list_row_layout: one row of a list. A row of one plain row is that row; a
// row of more lines is a segment holding them.
list_row_layout :: proc(u: ^Ui, r: iske.Value, seg: Seg, inset: bool) {
	kids := list(r, "kids")
	if len(kids) == 1 && seg_is(kids[0]) {
		node_layout(u, kids[0], seg, inset)
		return
	}
	bg, radius := item_shape(u, nil, seg)
	gap := 2 if seg.on && !seg.first else 0
	if clay.UI()({layout = {sizing = {grow(), fit()}, padding = pad(u, side(u, inset), side(u, inset), f32(gap), 0)}}) {
		if clay.UI(clay.ID(str(r, "k")))({layout = {sizing = {grow(), fit()}, layoutDirection = .TopToBottom}, backgroundColor = bg, cornerRadius = radius}) {
			column_layout(u, kids, false)
		}
	}
}

divider_layout :: proc(u: ^Ui, inset: bool) {
	if clay.UI()({layout = {sizing = {grow(), fit()}, padding = pad(u, side(u, inset), side(u, inset), 8, 8)}}) {
		if clay.UI()({layout = {sizing = {grow(), clay.SizingFixed(dp(u, 1))}}, backgroundColor = colour_get(u, "outline-variant")}) {}
	}
}

// custom_layout: a custom element (~name): a box the host draws, when the
// host knows the name; else its lines as the fallback.
custom_layout :: proc(u: ^Ui, v: iske.Value, inset: bool) {
	name := str(v, "name")
	if !custom_known(u, name) {
		if clay.UI()({layout = {sizing = {grow(), fit()}, layoutDirection = .TopToBottom}}) {
			column_layout(u, list(v, "kids"), inset)
		}
		return
	}
	k := str(v, "k")
	append(&u.customs, Draw{kind = .Custom, text = name, key = k})
	id := hit_add(u, k, on_get(v, "tap"), on_get(v, "hold"))
	data := rawptr(uintptr(len(u.customs)))
	if clay.UI(id)({layout = {sizing = {grow(), grow()}}, custom = {customData = data}}) {}
}

custom_known :: proc(u: ^Ui, name: string) -> bool {
	for n in u.host.customs {
		if n == name {
			return true
		}
	}
	return false
}
