import { calculate, type Draft, emptyDraft } from "./pricing.ts";

export type Snapshot = { draft: Draft; time: number; price: string };
export const historyLimit = 30;
const currency = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
// IDs internos das despesas não fazem parte da identidade de um cálculo.
const identity = (draft: Draft) =>
  JSON.stringify(draft, (key, value) => (key === "id" ? undefined : value));
export function remember(items: Snapshot[], draft: Draft, time = Date.now()) {
  const { price } = calculate(draft);
  if (!price) return items;
  const key = identity(draft);
  if (items.length && identity(items[0].draft) === key) return items;
  const snapshot = { draft, price: currency.format(price.toNumber()), time };
  return [snapshot, ...items.filter((item) => identity(item.draft) !== key)].slice(0, historyLimit);
}
export function clearProduct({ fixed, rates, revenue }: Draft): Draft {
  return { ...emptyDraft, fixed, rates, revenue };
}

export type Change = "product" | "all" | Draft;

export function confirmedChange(items: Snapshot[], current: Draft, action: Change) {
  if (typeof action !== "string") return { values: action, history: items };
  return {
    values: action === "product" ? clearProduct(current) : emptyDraft,
    history: remember(items, current),
  };
}
