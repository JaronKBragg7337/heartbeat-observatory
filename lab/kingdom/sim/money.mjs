// Kingdom • physical silver. All monetary amounts are whole farthings (F).
// The Lab's treasury control is a view demo. It never supplies the opening balance.
export const PENNY = 4, SHILLING = 12 * PENNY, POUND = 20 * SHILLING;
export const DISPLAY_LIMIT = 400 * POUND;
const values = { pennies: PENNY, halfpennies: 2, farthings: 1 };

function whole(n) {
  if (!Number.isSafeInteger(n) || n < 0) throw new RangeError('Expected non-negative whole money');
  return n;
}

// For opening stocks only. Breaking a penny during an exchange is not free.
export function coins(amountF = 0) {
  whole(amountF);
  return { pennies: Math.floor(amountF / 4), halfpennies: Math.floor(amountF % 4 / 2), farthings: amountF % 2 };
}

export function countF(stock) {
  if (!stock || Object.keys(stock).length !== 3 || !Object.keys(values).every(k => Object.hasOwn(stock,k))) throw new TypeError('Invalid coin stock');
  let sum = 0;
  for (const [name, value] of Object.entries(values)) sum = whole(sum + whole(stock[name]) * value);
  return sum;
}

function take(stock, amountF) {
  const selected = {};
  for (const [name, value] of Object.entries(values)) {
    selected[name] = Math.min(stock[name], Math.floor(amountF / value));
    amountF -= selected[name] * value;
  }
  return amountF === 0 ? selected : null;
}

function after(stock, out, incoming) {
  const next = {};
  for (const name of Object.keys(values)) next[name] = stock[name] - out[name] + incoming[name];
  countF(next);
  return next;
}

// A minimal overpayment is less than one penny. Change comes from the other purse.
// No mutation or IOU if the price cannot be made with the coins present.
export function exchange(from, to, priceF) {
  const available = countF(from);
  countF(to);
  if (from === to) throw new Error('Same purse');
  if (whole(priceF) > available) throw new Error('Insufficient silver');
  for (let extra = 0; extra < PENNY && extra <= available - priceF; extra++) {
    const tender = take(from, priceF + extra), change = take(to, extra);
    if (tender && change) return {
      tender, change, from: after(from, tender, change), to: after(to, change, tender)
    };
  }
  throw new Error('Cannot make change');
}

export function openTreasury(amountF) {
  whole(amountF);
  return { vault: coins(Math.min(DISPLAY_LIMIT, amountF)), overflow: coins(Math.max(0, amountF - DISPLAY_LIMIT)) };
}

// Only send shownPence to the old renderer. The other fields stay visible to the ledger.
export function treasuryView({ vault, overflow }) {
  if (vault === overflow) throw new Error('A chest cannot appear twice');
  const visible = countF(vault), overflowF = countF(overflow);
  if (visible > DISPLAY_LIMIT) throw new Error('Move excess to the reserve chest first');
  return { shownPence: Math.floor(visible / PENNY), looseF: visible % PENNY,
    overflowF, totalF: whole(visible + overflowF) };
}
