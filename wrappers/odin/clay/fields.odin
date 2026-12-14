package iske_clay

import "core:fmt"
import "core:strings"
import clay "clay"
import iske "../../../impl/odin"

// Text fields and sliders. The wrapper keeps only the text being typed in
// the focused field; each change goes back as the field's change action.

Fields :: struct {
	focus: string, // the focused field's key
	text:  [dynamic]u8,
}

field_layout :: proc(u: ^Ui, v: iske.Value, inset: bool) {
	if clay.UI()({layout = {sizing = {grow(), fit()}, padding = pad(u, side(u, inset), side(u, inset), 4, 4)}}) {
		switch {
		case str(v, "input") == "range":
			slider_layout(u, v)
		case str(v, "variant") == "search":
			search_layout(u, v)
		case:
			text_field_layout(u, v)
		}
	}
}

// field_value: what the field shows: the text being typed when focused.
field_value :: proc(u: ^Ui, v: iske.Value) -> (string, bool) {
	k := str(v, "k")
	if u.fields.focus == k {
		return string(u.fields.text[:]), true
	}
	return iske.value_string(field(v, "value")) if field(v, "value") != nil else "", false
}

// text_field_layout: M3 filled text field: 56 high, surface container
// highest, 4 top corners, a 1 dp on-surface-variant line (2 dp primary when
// focused); the label BodySmall, the text BodyLarge.
text_field_layout :: proc(u: ^Ui, v: iske.Value) {
	value, focused := field_value(u, v)
	id := hit_add(u, str(v, "k"), focus_act(v))
	r := dp(u, 4)
	line := clay.BorderElementConfig{color = colour_get(u, "primary" if focused else "on-surface-variant"), width = {bottom = dp16(u, 2 if focused else 1)}}
	layout := clay.LayoutConfig{sizing = {grow(), fit(dp(u, 56))}, padding = pad(u, 16, 16, 8, 8), layoutDirection = .TopToBottom, childAlignment = {y = .Center}}
	if clay.UI(id)({layout = layout, backgroundColor = colour_get(u, "surface-container-highest"), cornerRadius = {r, r, 0, 0}, border = line}) {
		label := str(v, "label")
		if label == "" && value == "" && !focused {
			text_put(u, str(v, "placeholder"), BODY, colour_get(u, "on-surface-variant"))
			return
		}
		field_text_layout(u, label, value, focused)
	}
}

// field_text_layout: a field's label (when it has one) over its text, with a
// caret when focused.
field_text_layout :: proc(u: ^Ui, label, value: string, focused: bool) {
	if clay.UI()({layout = {sizing = {grow(), fit()}, layoutDirection = .TopToBottom}}) {
		if label != "" {
			text_put(u, label, SMALL, colour_get(u, "primary" if focused else "on-surface-variant"))
		}
		shown := fmt.aprintf("%s|", value) if focused else value
		text_put(u, shown, BODY, colour_get(u, "on-surface"))
	}
}

// focus_act: a tap on a field focuses it (the wrapper's own action). It
// carries the field's change action and its line count for typing.
focus_act :: proc(v: iske.Value) -> iske.Value {
	if iske.truthy(field(v, "readOnly")) {
		return nil
	}
	return iske.obj("t", "focus", "k", str(v, "k"), "value", field(v, "value"), "change", field(v, "change"), "lines", field(v, "maxLines"))
}

// search_layout: M3 search bar: 56 high, full round, surface container high,
// a leading search icon, BodyLarge.
search_layout :: proc(u: ^Ui, v: iske.Value) {
	value, focused := field_value(u, v)
	id := hit_add(u, str(v, "k"), focus_act(v))
	layout := clay.LayoutConfig{sizing = {grow(), clay.SizingFixed(dp(u, 56))}, padding = pad(u, 16, 16, 0, 0), childGap = dp16(u, 16), childAlignment = {y = .Center}}
	if clay.UI(id)({layout = layout, backgroundColor = colour_get(u, "surface-container-high"), cornerRadius = clay.CornerRadiusAll(dp(u, 28))}) {
		text_put(u, "search", ICON, colour_get(u, "on-surface"))
		if value == "" && !focused {
			text_put(u, str(v, "placeholder"), BODY, colour_get(u, "on-surface-variant"))
		} else {
			text_put(u, fmt.aprintf("%s|", value) if focused else value, BODY, colour_get(u, "on-surface"))
		}
	}
}

// slider_layout: M3 slider (SliderTokens): tracks 16 high, full round
// (primary, then secondary container); handle 4 x 44, primary.
slider_layout :: proc(u: ^Ui, v: iske.Value) {
	r := list(v, "range")
	lo, hi := f32(iske.number_get(r[0])), f32(iske.number_get(r[1]))
	at := clamp((f32(iske.number_get(field(v, "value"))) - lo) / max(hi - lo, 1e-6), 0, 1)
	k := strings.concatenate({str(v, "k"), "|slider"})
	u.hits[clay.ID(k).id] = Hit{k = str(v, "k"), tap = slider_act(v)}
	if clay.UI()({layout = {sizing = {grow(), fit()}, layoutDirection = .TopToBottom}}) {
		text_put(u, str(v, "label"), SUPPORT, colour_get(u, "on-surface-variant"))
		layout := clay.LayoutConfig{sizing = {grow(), clay.SizingFixed(dp(u, 44))}, childGap = dp16(u, 6), childAlignment = {y = .Center}}
		if clay.UI(clay.ID(k))({layout = layout}) {
			track_layout(u, at, "primary")
			s := clay.SizingFixed(dp(u, 44))
			if clay.UI()({layout = {sizing = {clay.SizingFixed(dp(u, 4)), s}}, backgroundColor = colour_get(u, "primary"), cornerRadius = clay.CornerRadiusAll(dp(u, 2))}) {}
			track_layout(u, 1 - at, "secondary-container")
		}
	}
}

track_layout :: proc(u: ^Ui, part: f32, role: string) {
	h := clay.SizingFixed(dp(u, 16))
	w := clay.SizingPercent(part * 0.97)
	if clay.UI()({layout = {sizing = {w, h}}, backgroundColor = colour_get(u, role), cornerRadius = clay.CornerRadiusAll(dp(u, 8))}) {}
}

// slider_act: a slider's change, marked so the pointer fills in the value.
slider_act :: proc(v: iske.Value) -> iske.Value {
	if field(v, "change") == nil || iske.truthy(field(v, "readOnly")) {
		return nil
	}
	return iske.obj("t", "slide", "change", field(v, "change"), "range", field(v, "range"), "step", field(v, "step"))
}
