import { Decimal } from "decimal.js";

export type Charge = { id: string; label: string; amount: string };
const charges = (...labels: string[]): Charge[] =>
  labels.map((label) => ({ id: label, label, amount: "" }));
export const emptyDraft = {
  name: "",
  cost: "",
  freight: "",
  bag: "",
  profit: "",
  revenue: "",
  rates: charges("Maquininha", "Comissão", "Impostos"),
  fixed: charges("Aluguel", "Energia elétrica", "Funcionários", "Internet"),
};
export type Draft = typeof emptyDraft;

// Aceita vírgula ou ponto decimal e milhares no formato brasileiro.
export function valid(value: string) {
  return (
    !value ||
    /^(?:[0-9]{1,12}([.,][0-9]{1,2})?|[0-9]{1,3}([.][0-9]{3}){1,3},[0-9]{1,2})$/.test(value)
  );
}
const amount = (v: string) =>
  new Decimal(!v ? 0 : v.includes(",") ? v.replaceAll(".", "").replace(",", ".") : v);
const sum = (items: Charge[]) => items.reduce((s, x) => s.plus(amount(x.amount)), new Decimal(0));
const D = Decimal.clone({ precision: 60 });
export function calculate(d: Draft) {
  const { cost, freight, bag, profit, revenue, rates, fixed } = d;
  if (
    ![cost, freight, bag, profit, revenue, ...rates.concat(fixed).map((x) => x.amount)].every(valid)
  )
    return { error: "Revise os valores. Use números positivos com até duas casas decimais." };
  const base = new D(amount(cost)).plus(amount(freight)).plus(amount(bag));
  const monthly = sum(fixed);
  const sales = amount(revenue);
  if (monthly.gt(0) && sales.isZero())
    return { error: "Informe o faturamento previsto na aba Fixos." };
  const fees = sum(rates);
  const margin = amount(profit);
  // Multiplicar pelo faturamento evita arredondar o rateio antes da divisão final.
  const scale = monthly.isZero() ? new D(1) : new D(sales);
  const available = scale.mul(new D(100).minus(fees).minus(margin)).minus(monthly.mul(100));
  if (available.lte(0))
    return { error: "Taxas, parcela dos fixos e lucro devem somar menos de 100%." };
  if (!cost)
    return {
      error:
        freight || bag || profit || monthly.gt(0) || fees.gt(0)
          ? "Informe o preço de compra na aba Produto."
          : "",
    };
  if (amount(cost).isZero())
    return { error: "Informe um preço de compra maior que zero em Produto." };
  const price = base.mul(100).mul(scale).div(available).toDecimalPlaces(2, Decimal.ROUND_CEIL);
  const variable = price.mul(fees).div(100);
  const contribution = price.minus(variable).minus(base);
  const share = price.mul(monthly).div(scale);
  return {
    price,
    base,
    variable,
    contribution,
    percent: contribution.mul(100).div(price),
    share,
    profit: contribution.minus(share),
  };
}

export function validUnitCount(quantity: string) {
  return /^0*[1-9][0-9]*$/.test(quantity);
}

export function unitFreight(total: string, quantity: string) {
  if (!total || !quantity) return { error: "Informe o frete total e a quantidade." };
  if (!valid(total)) return { error: "Informe um frete total válido em reais." };
  if (!validUnitCount(quantity)) return { error: "Informe uma quantidade inteira maior que zero." };

  const totalCents = BigInt(amount(total).mul(100).toFixed(0));
  const units = BigInt(quantity);
  const unitCents = (totalCents + units - 1n) / units;
  const reais = unitCents / 100n;
  const cents = String(unitCents % 100n).padStart(2, "0");
  return {
    value: `${reais},${cents}`,
    rounded: totalCents % units !== 0n,
  };
}
