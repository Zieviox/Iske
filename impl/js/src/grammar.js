// Iske grammar tables: letters, modifiers, drawer sides, default colours, M3 type scale.

export const ROLES = {
  'primary': ['#2457d6', '#aec6ff'],
  'on-primary': ['#ffffff', '#002a77'],
  'secondary-container': ['#dbe2f9', '#3f4759'],
  'on-secondary-container': ['#141b2c', '#dbe2f9'],
  'surface': ['#fbfbff', '#1b1b1f'],
  'on-surface': ['#1b1b1f', '#e3e2e6'],
  'on-surface-variant': ['#44474f', '#c4c6d0'],
  'outline': ['#74777f', '#5d5f67'],
  'error': ['#ba1a1a', '#ffb4ab'],
  'on-error': ['#ffffff', '#690005'],
  'surface-container': ['#edeef4', '#26262a'],
  'surface-container-high': ['#e7e8ef', '#323236'],
  'surface-container-highest': ['#e1e2e9', '#35343a'],
  'surface-container-low': ['#f3f3fa', '#1b1b1f'],
  'outline-variant': ['#c4c6d0', '#44474f'],
  'toggle-on': ['#2457d6', '#4a72d6'],
  'toggle-knob': ['#ffffff', '#ffffff'],
  'inverse-surface': ['#303034', '#e3e2e6'],
  'inverse-on-surface': ['#f2f0f4', '#303034'],
  'inverse-primary': ['#aec6ff', '#2457d6'],
  // Status dot colours (bd): from the PP wireframe (dark) and current app.
  'ok': ['#2e7d4f', '#5fcf8c'],
  'warn': ['#9a6400', '#e8b04b'],
};

// A letter with an optional style ID (b12, b_danger), or a style ID alone (_error) on a line
// with no letter, like a tap row.
export const LETTER = /^(?:([LTICU]|dt|[btx])(\d+|_[\w-]+)?|(_[\w-]+))$/;
export const MODS = ['c', 'ct', 'cd', 'm', 'k', 'e', 'ec', 'i', 'n', 'ac', 'as', 'ae', 'ab', 'at', 'hd', 'ht', 'of', 'st', 'sr', 'ts', 'bn', 'gd', 'nm', 'pl', 'bu', 'fl', 'ml', 'bd', 'ad', 'sh', 'sv', 'shv', 'svh'];
// Drawer: d, then f (full) and one side: s start, e end, u up, b bottom (default). dfu = full, from the top.
export const DRAWER = /^df?[seub]?$/;
export const drawerOf = g => g && g.mods.find(m => DRAWER.test(m.id));
export const SIZES = [0, 12, 14, 16, 22, 24];
export const LINES = [0, 16, 20, 24, 28, 32];
export const GAPS = [0, 4, 8, 16, 24];
// Symbols a layout writes, and the Material Symbols icon each one stands for.
// "i@./name": names with a Material Symbol draw it (M3 list item leading icon: 24dp,
// on-surface-variant, no container); any other name draws its first letter in a tile.
export const NAMED_ICONS = {
  folder: 'folder', settings: 'settings', file: 'description', files: 'file_copy', attach: 'attach_file',
  help: 'help', search: 'search', chat: 'chat', key: 'key', palette: 'palette', plugin: 'extension',
  image: 'image', layers: 'layers', subtitles: 'subtitles', music: 'music_note', camera: 'videocam', movie: 'movie',
};

export const ICONS = {
  '?': 'help', '✕': 'close', '×': 'close', '‹': 'arrow_back', '▷': 'play_arrow', '▶': 'play_arrow',
  '⋮': 'more_vert', '+': 'add', '📌': 'push_pin', '☰': 'menu', '✓': 'check', '⌕': 'search', '›': 'chevron_right',
  '▾': 'arrow_drop_down', '⌄': 'expand_more', '🔍': 'search', '⌃': 'expand_less', '▴': 'arrow_drop_up',
  '⋮⋮': 'drag_indicator', '✎': 'edit', '◂': 'chevron_left', '⊕': 'add_circle', '⤢': 'open_in_full', '■': 'stop',
  '▸': 'chevron_right', '↻': 'refresh', '⋯': 'more_horiz', '↑': 'arrow_upward', '↓': 'arrow_downward',
  '⧉': 'content_copy', '❝': 'format_quote', '↗': 'open_in_new',
  '↶': 'undo', '↷': 'redo', '⏸': 'pause', '⏮': 'skip_previous', '⏭': 'skip_next', '◆': 'diamond',
  '▦': 'grid_view', '▤': 'view_timeline', '🗑': 'delete', '🖼': 'image', '💬': 'subtitles', '♪': 'music_note',
  '✥': 'open_with', '−': 'remove', '⇄': 'swap_horiz', '⛶': 'fit_screen', '←': 'arrow_back', '→': 'arrow_forward', '⇪': 'ios_share',
};
