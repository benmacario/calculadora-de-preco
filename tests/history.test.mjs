import assert from "node:assert/strict";
import test from "node:test";
import { clearProduct, confirmedChange, remember } from "../src/historyData.ts";
import { emptyDraft } from "../src/pricing.ts";

const product = {
  ...emptyDraft,
  cost: "10",
  name: "Café",
  profit: "10",
  revenue: "2000",
  fixed: [{ id: "a", label: "Aluguel", amount: "100" }],
  rates: [{ id: "b", label: "Cartão", amount: "3" }],
};
test("limpar produto mantém todas as despesas e previsão", () => {
  const { rates, fixed, revenue } = product;
  assert.deepEqual(clearProduct(product), { ...emptyDraft, rates, fixed, revenue });
});
test("histórico descarta inválidos e mantém os últimos 30 cálculos distintos", () => {
  let items = [];
  for (let i = 1; i <= 31; i++) items = remember(items, { ...product, cost: String(i) }, i);
  assert.equal(items.length, 30);
  assert.equal(items.at(-1).draft.cost, "2");
  assert.equal(items[0].draft.cost, "31");
  assert.equal(remember(items, emptyDraft), items);
  assert.equal(remember(items, { ...product, cost: "-1" }), items);
  const recent = remember(items, product);
  assert.equal(recent.length, 30);
  assert.equal(recent[0].draft.cost, "10");
  assert.equal(recent.filter((item) => item.draft.cost === "10").length, 1);
  assert.equal(remember(recent, product), recent);
});
test("ambas as limpezas arquivam apenas o cálculo final com suas despesas", () => {
  const final = { ...product, cost: "25" };
  for (const action of ["product", "all"]) {
    const { values, history } = confirmedChange([], final, action);
    assert.deepEqual(
      history.map((item) => item.draft),
      [final],
    );
    assert.deepEqual(values, action === "product" ? clearProduct(final) : emptyDraft);
    assert.equal(confirmedChange(history, values, action).history, history);
  }
});
test("restaurar substitui o rascunho sem arquivar ou reordenar", () => {
  const items = remember([], product);
  const result = confirmedChange(items, { ...product, cost: "40" }, items[0].draft);
  assert.equal(result.history, items);
  assert.deepEqual(result.values, product);
});
