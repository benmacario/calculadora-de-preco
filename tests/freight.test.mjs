import assert from "node:assert/strict";
import test from "node:test";
import { unitFreight } from "../src/pricing.ts";

test("rateia frete por unidade em centavos", () => {
  assert.deepEqual(unitFreight("30,00", "6"), { value: "5,00", rounded: false });
  assert.deepEqual(unitFreight("1,00", "3"), { value: "0,34", rounded: true });
  assert.deepEqual(unitFreight("0", "4"), { value: "0,00", rounded: false });
});

test("exige total válido e quantidade inteira positiva", () => {
  for (const [total, quantity] of [
    ["", "3"],
    ["1", "0"],
    ["1", "2,5"],
    ["1", "000"],
    ["-1", "3"],
    ["1,123", "3"],
  ]) {
    assert.ok(unitFreight(total, quantity).error);
  }
});

test("aceita quantidade inteira com zeros à esquerda", () => {
  assert.deepEqual(unitFreight("1,00", "03"), { value: "0,34", rounded: true });
});

test("quantidade grande mantém cobertura do frete", () => {
  assert.deepEqual(unitFreight("0,01", "100000000000000000000"), { value: "0,01", rounded: true });
});
