import { isRotatable } from './engine.js';

const TURN = { '>': '0deg', v: '90deg', '<': '180deg', '^': '270deg' };

/** CSS class names for a board character; shared by the game board and the editor. */
export function kindOf(ch, lit = false) {
  if (isRotatable(ch)) {
    const kind = ch === '/' || ch === '%' ? 'mirror' : 'mirror back';
    return ch === '%' || ch === '&' ? `${kind} splitter` : kind;
  }
  if (ch === 'T') return lit ? 'target lit' : 'target';
  if (ch === '#') return 'wall';
  if (TURN[ch]) return 'emitter';
  return 'empty';
}

export function paintCell(cell, ch, lit = false) {
  const kind = kindOf(ch, lit);
  cell.className = `cell ${kind}`;
  if (TURN[ch]) cell.style.setProperty('--turn', TURN[ch]);
  return kind;
}
