// A level travels in the URL hash: #name=My%20level&rows=..T..-.....-> (rows joined by "-").
export const TILES = '.#T/\\%&><^v';
export const MIN_SIZE = 3;
export const MAX_SIZE = 10;

export function encodeLevel({ name, rows }) {
  return `#${new URLSearchParams({ name, rows: rows.join('-') })}`;
}

/** Parse and validate a level from a URL hash. Returns { name, rows } or null for anything malformed. */
export function decodeLevel(hash) {
  const params = new URLSearchParams(hash.replace(/^#/, ''));
  const rows = params.get('rows')?.split('-');
  if (!rows) return null;
  const width = rows[0].length;
  const sizeOk = (n) => n >= MIN_SIZE && n <= MAX_SIZE;
  if (!sizeOk(width) || !sizeOk(rows.length)) return null;
  if (!rows.every((row) => row.length === width && [...row].every((ch) => TILES.includes(ch)))) return null;
  if (rows.join('').match(/[<>^v]/g)?.length !== 1) return null;
  if (!rows.join('').includes('T')) return null;
  const name = (params.get('name') ?? '').trim().slice(0, 40) || 'Shared level';
  return { name, rows };
}
