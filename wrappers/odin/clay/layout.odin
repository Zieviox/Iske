package iske_clay

import clay "clay"
import iske "../../../impl/odin"

// The M3 numbers below are the DOM wrapper's (wrappers/js/dom/iske.css, from
// the Compose token files): lengths in dp, text in sp.

BODY :: Text_Style{16, 24, 400, false} // BodyLarge
LABEL :: Text_Style{14, 20, 500, false} // LabelLarge
SUPPORT :: Text_Style{14, 20, 400, false} // BodyMedium
SMALL :: Text_Style{12, 16, 400, false} // BodySmall
ICON :: Text_Style{24, 24, 400, true}

// Seg: where a row sits in an M3 segmented list (grouped lists).
Seg :: struct {
	on:          bool,
	first, last: bool,
}

dp :: proc(u: ^Ui, x: f32) -> f32 {
	return x * u.scale
}

dp16 :: proc(u: ^Ui, x: f32) -> u16 {
	return u16(x * u.scale + 0.5)
}

pad :: proc(u: ^Ui, left, right, top, bottom: f32) -> clay.Padding {
	return {dp16(u, left), dp16(u, right), dp16(u, top), dp16(u, bottom)}
}

// sp: a text style in px for the app's text size.
sp :: proc(u: ^Ui, st: Text_Style) -> Text_Style {
	out := st
	scale := u.scale if st.icon else u.text
	out.size, out.line = st.size * scale, st.line * scale
	return out
}

text_put :: proc(u: ^Ui, s: string, st: Text_Style, color: clay.Color) {
	clay.TextDynamic(s, text_config(sp(u, st), color))
}

grow :: proc() -> clay.SizingAxis {
	return clay.SizingGrow({})
}

fit :: proc(min: f32 = 0) -> clay.SizingAxis {
	return clay.SizingFit({min = min})
}

// hit_add: the element id for a node key; a tap or hold on it sends the
// node's actions.
hit_add :: proc(u: ^Ui, k: string, tap: iske.Value, hold: iske.Value = nil) -> clay.ElementId {
	id := clay.ID(k)
	if tap != nil || hold != nil {
		u.hits[id.id] = Hit{k, tap, hold}
	}
	return id
}

field :: proc(v: iske.Value, key: string) -> iske.Value {
	x, _ := iske.act_get(v, key)
	return x
}

str :: proc(v: iske.Value, key: string) -> string {
	return iske.act_str(v, key)
}

list :: proc(v: iske.Value, key: string) -> iske.List {
	l, _ := field(v, key).(iske.List)
	return l
}

on_get :: proc(v: iske.Value, key: string) -> iske.Value {
	return field(field(v, "on"), key)
}

// app_layout: the root: top bar, screen, banners, pop-ups and the toast.
app_layout :: proc(u: ^Ui, root: iske.Value) {
	bg := colour_get(u, "surface")
	if clay.UI(clay.ID("app"))({layout = {sizing = {grow(), grow()}, layoutDirection = .TopToBottom}, backgroundColor = bg}) {
		if top := field(root, "top"); top != nil {
			bar_layout(u, top)
		}
		for b in list(root, "banners") {
			note_layout(u, b, false)
		}
		screen_layout(u, field(root, "screen"))
		for p, i in list(root, "pops") {
			pop_layout(u, p, i)
		}
		if t := field(root, "toast"); t != nil {
			note_layout(u, t, true)
		}
	}
}

// bar_layout: M3 top app bar, 64 high, 4 side space.
bar_layout :: proc(u: ^Ui, bar: iske.Value) {
	decl := clay.ElementDeclaration {
		layout = {sizing = {grow(), fit(dp(u, 64))}, padding = pad(u, 4, 4, 0, 0), childAlignment = {y = .Center}},
	}
	if clay.UI()(decl) {
		node_layout(u, field(bar, "row"), {})
	}
}

// screen_layout: the page: scrolls down, 8 above and 16 below its lines.
screen_layout :: proc(u: ^Ui, screen: iske.Value) {
	// The scroll offset belongs to the open element: open it first.
	layout := clay.LayoutConfig{sizing = {grow(), grow()}, padding = pad(u, 0, 0, 8, 16), layoutDirection = .TopToBottom}
	if clay.UI(clay.ID(str(screen, "k")))({layout = layout, clip = {vertical = true, childOffset = clay.GetScrollOffset()}}) {
		column_layout(u, list(screen, "kids"), true)
	}
}

// column_layout: lines one under the other. In grouped lists, rows next to
// each other form one M3 segmented list.
column_layout :: proc(u: ^Ui, kids: iske.List, inset: bool) {
	grouped := u.app.sizing.grouped && inset
	for kid, i in kids {
		seg := Seg{grouped && seg_is(kid), false, false}
		if seg.on {
			seg.first = i == 0 || !seg_is(kids[i - 1])
			seg.last = i == len(kids) - 1 || !seg_is(kids[i + 1])
		}
		node_layout(u, kid, seg, inset)
	}
}

// seg_is: a plain row (not a button) takes part in a segmented list.
seg_is :: proc(v: iske.Value) -> bool {
	return str(v, "t") == "row" && field(v, "variant") == nil
}

node_layout :: proc(u: ^Ui, v: iske.Value, seg: Seg, inset := false) {
	switch str(v, "t") {
	case "row":
		row_layout(u, v, seg, inset)
	case "text":
		text_layout(u, v, inset)
	case "field":
		field_layout(u, v, inset)
	case "group":
		group_layout(u, v, inset)
	case "expand":
		expand_layout(u, v, inset)
	case "split":
		split_layout(u, v, inset)
	case "list":
		list_layout(u, v, inset)
	case "tabs":
		tabs_layout(u, v, inset)
	case "chips":
		chips_layout(u, v, inset)
	case "dropdown":
		dropdown_layout(u, v, inset)
	case "custom":
		custom_layout(u, v, inset)
	case "divider":
		divider_layout(u, inset)
	}
}

// side: the 16 dp side space of lines on a screen (none inside a part).
side :: proc(u: ^Ui, inset: bool) -> f32 {
	return 16 if inset else 0
}
