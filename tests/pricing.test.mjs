import assert from "node:assert/strict";
import test from "node:test";
import { calculate, emptyDraft, valid } from "../src/pricing.ts";

const line = (amount) => ({ id: "extra", label: "Extra", amount });
const draft = {
  ...emptyDraft,
  cost: "10",
  freight: "1,50",
  bag: "0,50",
  profit: "10",
  fixed: [line("2.000,00")],
  revenue: "10000",
  rates: [line("3"), line("7")],
};
test("rateio por faturamento preserva a contribuição antes dos fixos", () => {
  const result = calculate(draft);
  assert.equal(result.price.toString(), "20");
  assert.equal(result.contribution.toString(), "6");
  assert.equal(result.percent.toString(), "30");
  assert.equal(result.share.toString(), "4");
  assert.equal(result.profit.toString(), "2");
});
test("arredonda para cima apenas o preço final", () => {
  const result = calculate({ ...emptyDraft, cost: "10", rates: [line("10")] });
  assert.equal(result.price.toString(), "11.12");
  assert.equal(result.contribution.toFixed(2), "0.01");
});
test("rateio periódico sem centavo extra", () => {
  assert.equal(
    calculate({ ...emptyDraft, cost: "2", fixed: [line("1")], revenue: "3" }).price.toString(),
    "3",
  );
});
test("sem fixos dispensa faturamento", () => {
  assert.equal(calculate({ ...emptyDraft, cost: "0,01" }).price.toString(), "0.01");
  assert.equal(calculate(emptyDraft).price, undefined);
});
test("impede entradas inválidas, rateio indefinido e soma a partir de 100%", () => {
  for (const change of [
    { cost: "0" },
    { cost: "-1" },
    { revenue: "" },
    { bag: "1.1234" },
    { profit: "70" },
    { rates: [line("105")] },
  ]) {
    assert.ok(calculate({ ...draft, ...change }).error);
  }
});
test("decimais pt-BR e teclado com ponto", () => {
  for (const v of ["1,25", "0.2", "1.500,00", "12"]) assert.ok(valid(v));
  for (const v of ["1,2,3", "1.000", "3e2", "$", "-10", "0,009"]) assert.ok(!valid(v));
});

test("entrada parcial não sugere preço zero antes da compra", () => {
  for (const change of [
    { freight: "2" },
    { bag: "0,10" },
    { profit: "10" },
    { rates: [line("5")] },
  ]) {
    const result = calculate({ ...emptyDraft, ...change });
    assert.match(result.error, /preço de compra/);
    assert.equal(result.price, undefined);
  }
});
