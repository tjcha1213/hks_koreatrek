import type { Cell } from "./payment-schema";
import type { CellWrite } from "./payment-store";
const blank = (value: Cell | undefined) => value == null || value === "";
export function availablePaymentRow(row: Cell[]) {
  // Ignore M:Q: they contain the template's independent summaries.
  // A standalone 완료 marker is template filler, not a transaction.
  return (
    Array.from({ length: 11 }, (_, i) => row[i]).every(blank) &&
    (blank(row[11]) || row[11] === "완료") &&
    Array.from({ length: 8 }, (_, i) => row[17 + i]).every(blank)
  );
}
export function firstAvailablePaymentRow(rows: Cell[][]) {
  for (let index = 1; index <= rows.length; index++)
    if (availablePaymentRow(rows[index] || [])) return index + 1;
  return 2;
}
export function paymentRowWrites(rowNumber: number, row: Cell[]): CellWrite[] {
  return [
    {
      range: `A${rowNumber}:L${rowNumber}`,
      values: [Array.from({ length: 12 }, (_, i) => row[i] ?? "")],
    },
    {
      range: `R${rowNumber}:Y${rowNumber}`,
      values: [Array.from({ length: 8 }, (_, i) => row[17 + i] ?? "")],
    },
  ];
}
// Serialize writers in this server process so simultaneous submissions cannot
// choose the same available row. Independent deployments/direct sheet editors
// still need coordination because Sheets has no compare-and-swap operation.
const globalLocks = globalThis as typeof globalThis & {
  trekPaymentWriteLocks?: Map<string, Promise<void>>;
};
const locks = (globalLocks.trekPaymentWriteLocks ??= new Map<
  string,
  Promise<void>
>());
export async function withPaymentWriteLock<T>(
  key: string,
  write: () => Promise<T>,
): Promise<T> {
  const previous = locks.get(key) ?? Promise.resolve();
  let release!: () => void;
  const current = new Promise<void>((resolve) => {
    release = resolve;
  });
  const tail = previous.then(() => current);
  locks.set(key, tail);
  await previous;
  try {
    return await write();
  } finally {
    release();
    if (locks.get(key) === tail) locks.delete(key);
  }
}
