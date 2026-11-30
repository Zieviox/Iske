// Data refs and line conditions. Pure: data, scope and warn come in; nothing global.
// A ref is plain data: { path: [...] } into the data, or { value } for a constant,
// so actions that write can be sent around and stored.
//   scope = { params: { $name: ref }, itemPath: path of the current list item }
//   ctx   = { data, warn }

export const hasMod = (n, id) => n.mods.some(m => m.id === id);
export const modOf = (n, id) => n.mods.find(m => m.id === id);

export function walk(o, path) {
  for (const k of path) {
    if (o == null) return undefined;
    o = o[k];
  }
  return o;
}

// A copy of o with the value at path replaced (the old data is never changed).
export function setIn(o, path, v) {
  if (!path.length) return v;
  const [k, ...rest] = path;
  const copy = Array.isArray(o) ? o.slice() : { ...(o || {}) };
  copy[k] = setIn(copy[k], rest, v);
  return copy;
}

export const refGet = (ref, data) => (!ref ? undefined : 'value' in ref ? ref.value : walk(data, ref.path));
export const writable = ref => !!(ref && ref.path);

// $x: a value passed into a reusable piece. @./file: a file path.
// @CAPS: data, read from the current list item first, then the data.
export function makeRef(tok, scope, ctx) {
  if (!tok) return null;
  if (tok[0] === '$') {
    const r = scope.params && scope.params[tok];
    if (!r) ctx.warn(`"${tok}" is used outside a reusable piece, or was not passed in`);
    return r || null;
  }
  if (tok.startsWith('@./')) return { value: tok.slice(1) };
  const path = tok.slice(1).split('.');
  if (!/^[A-Z]/.test(path[0])) return null;
  const item = scope.itemPath && walk(ctx.data, scope.itemPath);
  if (item && typeof item === 'object' && path[0] in item) return { path: [...scope.itemPath, ...path] };
  if (!(path[0] in ctx.data)) ctx.warn(`data ${tok} is not in the data`);
  return { path };
}

export const readTok = (tok, scope, ctx) => refGet(makeRef(tok, scope, ctx), ctx.data);

// A condition on a modifier: "@DATA" = DATA has something; "@DATA-x" = DATA is x;
// "@DATA-" or "@DATA-0" = DATA is 0, no, empty or missing.
export function holds(m, scope, ctx) {
  const v = readTok(m.src, scope, ctx);
  const empty = !v || (Array.isArray(v) && !v.length);
  if (m.val === undefined) return !empty;
  return m.val === '' || m.val === '0' ? empty : String(v) === m.val;
}

// "+ hd" hides a line, "+ ht" highlights it; "+ hd@DATA..." only while it holds.
// Several on one line: all their conditions must hold.
export function allHold(n, id, scope, ctx) {
  const ms = n.mods.filter(x => x.id === id);
  return ms.length > 0 && ms.every(m => !m.src || holds(m, scope, ctx));
}

// Badges ("+ bd@DATA"), M3 BadgeTokens: true = small dot, a number = count,
// a state word = status dot before the label. Returns plain descriptions.
export const STATUS = ['ready', 'busy', 'off', 'none', 'idle'];
export function badges(n, scope, ctx) {
  return n.mods.filter(m => m.id === 'bd' && m.src).map(m => {
    const v = readTok(m.src, scope, ctx);
    if (STATUS.includes(v)) return { kind: 'status', state: v };
    if (typeof v === 'number' && v > 0) return { kind: 'count', count: Math.min(v, 999) };
    return v === true ? { kind: 'dot' } : null;
  }).filter(Boolean);
}

// A style named after a letter (b, T, L ...) styles every line with that letter;
// an ID like b12 or b_find adds to it for that one line.
export function styleOf(styles, id, line, letter, warn) {
  const base = (letter && styles[letter]) || {};
  if (!id) return base;
  if (!styles[id]) {
    warn(`line ${line}: style "${id}" is not in the style sheet`);
    return base;
  }
  return { ...base, ...styles[id] };
}

// "T -- ec" tucks a long text (over N + 2 lines or 600 characters; N = 6 or "ecN").
export function tuckLines(n, text) {
  const lines = (modOf(n, 'ec') || {}).num || 6;
  const t = String(text || '');
  return t.length > 600 || t.split('\n').length > lines + 2 ? lines : 0;
}
