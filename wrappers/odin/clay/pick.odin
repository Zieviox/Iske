package iske_clay

import clay "clay"
import iske "../../../impl/odin"

// Tabs, chips and dropdowns.

// tabs_layout: M3 primary tabs: 48 high, LabelLarge, on-surface-variant
// (primary when on, with a 3 dp indicator); a 1 dp outline-variant line under
// them. Pick-one chips ("C -- c") draw as chips.
tabs_layout :: proc(u: ^Ui, v: iske.Value, inset: bool) {
	if str(v, "variant") == "chips" {
		chips_row_layout(u, v, list(v, "items"), true, inset)
	} else {
		tab_bar_layout(u, v)
	}
	column_layout(u, list(v, "body"), inset)
}

tab_bar_layout :: proc(u: ^Ui, v: iske.Value) {
	line := clay.BorderElementConfig{color = colour_get(u, "outline-variant"), width = {bottom = dp16(u, 1)}}
	if clay.UI()({layout = {sizing = {grow(), fit()}}, border = line}) {
		for item in list(v, "items") {
			tab_layout(u, item)
		}
		for e in list(v, "end") {
			node_layout(u, e, {})
		}
	}
}

tab_layout :: proc(u: ^Ui, item: iske.Value) {
	on := iske.truthy(field(item, "on"))
	fg := colour_get(u, "primary" if on else "on-surface-variant")
	id := hit_add(u, str(item, "k"), field(item, "act"))
	layout := clay.LayoutConfig{sizing = {grow(), clay.SizingFixed(dp(u, 48))}, layoutDirection = .TopToBottom, childAlignment = {.Center, .Bottom}}
	if clay.UI(id)({layout = layout}) {
		if clay.UI()({layout = {sizing = {fit(), grow()}, childGap = dp16(u, 4), childAlignment = {.Center, .Center}}}) {
			text_put(u, str(item, "label"), LABEL, fg)
			for p in list(item, "parts") {
				node_layout(u, p, {})
			}
		}
		bar := clay.Color{} if !on else fg
		r := dp(u, 3)
		if clay.UI()({layout = {sizing = {grow(), clay.SizingFixed(dp(u, 3))}}, backgroundColor = bar, cornerRadius = {r, r, 0, 0}}) {}
	}
}

chips_layout :: proc(u: ^Ui, v: iske.Value, inset: bool) {
	cap_layout(u, str(v, "cap"), inset)
	chips_row_layout(u, v, list(v, "items"), false, inset)
}

// chips_row_layout: M3 filter chips in a row that scrolls across, 8 apart.
chips_row_layout :: proc(u: ^Ui, v: iske.Value, items: iske.List, pick: bool, inset: bool) {
	layout := clay.LayoutConfig{sizing = {grow(), fit()}, childGap = dp16(u, 8), padding = pad(u, side(u, inset), side(u, inset), 8, 8)}
	k := str(v, "k")
	if clay.UI(clay.ID(k, 1))({layout = layout, clip = {horizontal = true, childOffset = clay.GetScrollOffset()}}) {
		for item in items {
			chip_layout(u, item)
		}
	}
}

// chip_layout: M3 filter chip: 32 high, 8 corners, 16 side space,
// LabelLarge; off: 1 dp outline-variant; on: secondary container and ✓.
chip_layout :: proc(u: ^Ui, item: iske.Value) {
	on := iske.truthy(field(item, "on"))
	id := hit_add(u, str(item, "k"), field(item, "act"))
	bg := colour_get(u, "secondary-container") if on else clay.Color{}
	fg := colour_get(u, "on-secondary-container" if on else "on-surface-variant")
	border := clay.BorderElementConfig{} if on else {color = colour_get(u, "outline-variant"), width = clay.BorderOutside(dp16(u, 1))}
	layout := clay.LayoutConfig{sizing = {fit(), clay.SizingFixed(dp(u, 32))}, padding = pad(u, 8 if on else 16, 16, 0, 0), childGap = dp16(u, 8), childAlignment = {y = .Center}}
	if clay.UI(id)({layout = layout, backgroundColor = bg, cornerRadius = clay.CornerRadiusAll(dp(u, 8)), border = border}) {
		if on {
			text_put(u, "check", {18, 18, 400, true}, fg)
		}
		text_put(u, str(item, "label"), LABEL, fg)
	}
}

// dropdown_layout: M3 exposed dropdown menu: a filled field with the value
// and ▾; open, a menu under it (surface container, 4 corners, 48 high items).
dropdown_layout :: proc(u: ^Ui, v: iske.Value, inset: bool) {
	open := iske.truthy(field(v, "open"))
	id := hit_add(u, str(v, "k"), field(v, "toggle"))
	if clay.UI()({layout = {sizing = {grow(), fit()}, padding = pad(u, side(u, inset), side(u, inset), 4, 4), layoutDirection = .TopToBottom}}) {
		layout := clay.LayoutConfig{sizing = {grow(), fit(dp(u, 56))}, padding = pad(u, 16, 12, 8, 8), childAlignment = {y = .Center}}
		r := dp(u, 4)
		line := clay.BorderElementConfig{color = colour_get(u, "on-surface-variant"), width = {bottom = dp16(u, 1)}}
		if clay.UI(id)({layout = layout, backgroundColor = colour_get(u, "surface-container-highest"), cornerRadius = {r, r, 0, 0}, border = line}) {
			field_text_layout(u, str(v, "cap"), str(v, "value"), false)
			text_put(u, "arrow_drop_up" if open else "arrow_drop_down", ICON, colour_get(u, "on-surface-variant"))
		}
		if open {
			menu_layout(u, v)
		}
	}
	column_layout(u, list(v, "body"), inset)
}

menu_layout :: proc(u: ^Ui, v: iske.Value) {
	float := clay.FloatingElementConfig{attachTo = .Parent, attachment = {.LeftTop, .LeftBottom}, zIndex = 20, offset = {0, -dp(u, 2)}}
	layout := clay.LayoutConfig{sizing = {grow(), fit()}, padding = pad(u, 0, 0, 8, 8), layoutDirection = .TopToBottom}
	if clay.UI()({layout = layout, floating = float, backgroundColor = colour_get(u, "surface-container"), cornerRadius = clay.CornerRadiusAll(dp(u, 4))}) {
		for c in list(v, "choices") {
			menu_item_layout(u, c)
		}
		if acts := list(v, "actions"); len(acts) > 0 {
			divider_layout(u, false)
			for a in acts {
				menu_item_layout(u, a)
			}
		}
	}
}

menu_item_layout :: proc(u: ^Ui, c: iske.Value) {
	on := iske.truthy(field(c, "on"))
	act := field(c, "act")
	if act == nil {
		act = on_get(c, "tap")
	}
	id := hit_add(u, str(c, "k"), act)
	bg := colour_get(u, "secondary-container") if on else clay.Color{}
	if clay.UI(id)({layout = {sizing = {grow(), fit(dp(u, 48))}, padding = pad(u, 12, 12, 0, 0), childAlignment = {y = .Center}}, backgroundColor = bg}) {
		text_put(u, str(c, "label"), LABEL, colour_get(u, "on-secondary-container" if on else "on-surface"))
	}
}
