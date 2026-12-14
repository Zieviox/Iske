// The shared conformance cases (test/cases): every Iske implementation must
// turn each case into the same tree as the JavaScript one, text for text.
// Run: odin test impl/odin/tests
package iske_tests

import "core:fmt"
import "core:mem/virtual"
import "core:os"
import "core:strings"
import "core:testing"
import iske ".."

CASES :: #directory + "/../../../test/cases/"
STYLE :: #directory + "/../../../spec/default.style"

// The cases this implementation covers so far (Reel's subset).
NAMES := []string {
	"toggles", "nav", "controls", "icons", "conditions", "off",
	"pieces", "expand", "chips", "tabs", "dropdown", "page", "follow", "notes", "persona", "tuck", "custom",
}

case_file_read :: proc(name, ext: string) -> string {
	data, err := os.read_entire_file(strings.concatenate({CASES, name, ext}), context.allocator)
	return string(data) if err == nil else ""
}

// case_run gives the case's result as the JSON text the runner writes.
case_run :: proc(name: string, style: string) -> string {
	app := iske.app_create(case_file_read(name, ".layout"), style)
	data, _ := iske.json_parse(case_file_read(name, ".data.json"))
	store := iske.store_create(app, data)
	effects := make(iske.List)
	actions, _ := iske.json_parse(case_file_read(name, ".actions.json"))
	for a in actions.(iske.List) {
		fx := iske.act(app, &store, a, {}, context.allocator)
		append(&effects, ..fx[:])
	}
	v := iske.view(app, &store, {}, context.allocator)
	warnings := make(iske.List)
	for w in app.warnings {
		append(&warnings, w)
	}
	for w in v.out.warnings {
		append(&warnings, w)
	}
	result := iske.obj("root", v.root, "warnings", warnings, "effects", effects)
	return strings.concatenate({iske.json_format(result, 1), "\n"})
}

@(test)
cases_test :: proc(t: ^testing.T) {
	arena: virtual.Arena
	_ = virtual.arena_init_growing(&arena)
	defer virtual.arena_destroy(&arena)
	context.allocator = virtual.arena_allocator(&arena)
	style_data, _ := os.read_entire_file(STYLE, context.allocator)
	bad := 0
	for name in NAMES {
		got := case_run(name, string(style_data))
		want := case_file_read(name, ".tree.json")
		if got != want {
			bad += 1
			_ = os.write_entire_file(fmt.tprintf("/tmp/iske-%s.json", name), transmute([]u8)got)
		}
		fmt.printfln("%s %s", "ok  " if got == want else "DIFF", name)
	}
	testing.expectf(t, bad == 0, "%d of %d cases differ (got: /tmp/iske-<name>.json)", bad, len(NAMES))
}
