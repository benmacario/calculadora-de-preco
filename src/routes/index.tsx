import { useForm } from "@tanstack/react-form";
import { createFileRoute } from "@tanstack/react-router";
import {
  Box,
  CircleHelp,
  Info,
  Percent,
  Plus,
  RotateCcw,
  Search,
  Store,
  Tag,
  Trash2,
  X,
} from "lucide-react";
import { useRef, useState } from "react";
import { History } from "../History";
import { type Change, confirmedChange } from "../historyData";
import { type Charge, calculate, emptyDraft, unitFreight, valid, validUnitCount } from "../pricing";
import { Summary } from "../Summary";
import { useDraft, useHistory } from "../storage";

export const Route = createFileRoute("/")({
  ssr: false,
  component: App,
  pendingComponent: () => <p role="status">Carregando calculadora…</p>,
});
const tabs = [
  ["Produto", Box],
  ["Variáveis", Percent],
  ["Fixos", Store],
] as const;
function App() {
  const { data, isPending } = useDraft();
  if (isPending) return <p role="status">Carregando dados locais…</p>;
  return <Calculator store={data} />;
}
function Calculator({ store }: { store: ReturnType<typeof useDraft>["data"] }) {
  const initial = store?.initial ?? emptyDraft;
  const [active, setActive] = useState(0);
  const [freightOpen, setFreightOpen] = useState(false);
  const { failed, items, persist } = useHistory(store);
  const help = useRef<HTMLDialogElement>(null);
  const reset = useRef<HTMLDialogElement>(null);
  const freightToggle = useRef<HTMLButtonElement>(null);
  const [action, setAction] = useState<Change>("product");
  const label =
    action === "product" ? "Limpar produto" : action === "all" ? "Limpar tudo" : "Restaurar";
  function confirmChange(next: typeof action) {
    setAction(next);
    reset.current?.showModal();
  }
  function applyChange() {
    const { values, history } = confirmedChange(items, form.state.values, action);
    form.reset(values, { keepDefaultValues: true });
    persist(values, history);
    setActive(0);
    setFreightOpen(false);
    reset.current?.close();
    requestAnimationFrame(() => document.getElementById("purchase-price")?.focus());
  }
  const form = useForm({
    defaultValues: initial,
    listeners: { onChange: ({ formApi }) => persist(formApi.state.values) },
  });
  function number(name: "cost" | "bag" | "profit" | "revenue", title: string) {
    return (
      <form.Field name={name}>
        {(field) => (
          <Numeric
            title={title}
            percent={name === "profit"}
            value={field.state.value}
            change={field.handleChange}
          />
        )}
      </form.Field>
    );
  }
  function extras(key: "rates" | "fixed") {
    const isRate = key === "rates";
    return (
      <form.Field name={key} mode="array">
        {(list) => (
          <>
            {list.state.value.map((item: Charge, i) => (
              <div className="charge" key={item.id}>
                {i < emptyDraft[key].length ? (
                  <form.Field name={`${key}[${i}].amount` as const}>
                    {(field) => (
                      <Numeric
                        title={item.label}
                        percent={isRate}
                        value={field.state.value}
                        change={field.handleChange}
                      />
                    )}
                  </form.Field>
                ) : (
                  <div className="extra">
                    <form.Field name={`${key}[${i}].label` as const}>
                      {(field) => (
                        <label>
                          Descrição
                          <input
                            placeholder="Ex. Transporte"
                            value={field.state.value}
                            onChange={(e) => field.handleChange(e.target.value)}
                          />
                        </label>
                      )}
                    </form.Field>
                    <form.Field name={`${key}[${i}].amount` as const}>
                      {(field) => (
                        <Numeric
                          title="Valor"
                          percent={isRate}
                          value={field.state.value}
                          change={field.handleChange}
                        />
                      )}
                    </form.Field>
                    <button
                      type="button"
                      aria-label="Remover item"
                      onClick={() => list.removeValue(i)}
                    >
                      <Trash2 />
                    </button>
                  </div>
                )}
              </div>
            ))}
            <button
              className="add"
              type="button"
              onClick={() => list.pushValue({ id: crypto.randomUUID(), label: "", amount: "" })}
            >
              <Plus />
              Adicionar {isRate ? "taxa" : "custo fixo"}
            </button>
          </>
        )}
      </form.Field>
    );
  }
  return (
    <>
      <header>
        <div className="wrap bar">
          <div className="brand">
            <span>
              <Tag size={24} strokeWidth={2.6} />
            </span>
            Precifica
          </div>
          <History items={items} failed={failed} restore={confirmChange} />
          <button className="help" type="button" onClick={() => help.current?.showModal()}>
            <CircleHelp aria-label="Ajuda" />
            <span>Como funciona</span>
          </button>
        </div>
      </header>
      <main className="wrap workspace">
        <section>
          <h1 className="sr-only">Calculadora de preço</h1>
          <form onSubmit={(e) => e.preventDefault()}>
            <div className="tabs">
              {tabs.map(([label, Icon], i) => (
                <button
                  type="button"
                  aria-pressed={active === i}
                  key={label}
                  onClick={() => {
                    setActive(i);
                    if (i !== 0) setFreightOpen(false);
                  }}
                >
                  <Icon />
                  {label}
                </button>
              ))}
            </div>
            <div className="fields">
              {active === 0 ? (
                <>
                  <form.Field name="name">
                    {(field) => (
                      <label className="wide">
                        Nome do produto <small>(opcional)</small>
                        <input
                          placeholder="Ex. Café torrado 500 g"
                          value={field.state.value}
                          onChange={(e) => field.handleChange(e.target.value)}
                        />
                      </label>
                    )}
                  </form.Field>
                  {number("cost", "Preço de compra")}
                  <form.Field name="freight">
                    {(field) => (
                      <div className="freight-field">
                        <Numeric
                          title="Frete por unidade"
                          value={field.state.value}
                          change={field.handleChange}
                        />
                        <button
                          className="freight-toggle"
                          ref={freightToggle}
                          type="button"
                          aria-expanded={freightOpen}
                          aria-controls="freight-calculator"
                          onClick={() => setFreightOpen(!freightOpen)}
                        >
                          {freightOpen ? "Fechar cálculo de frete" : "Calcular pelo frete total"}
                        </button>
                        <div id="freight-calculator" hidden={!freightOpen}>
                          {freightOpen && (
                            <FreightCalculator
                              apply={(value) => {
                                field.handleChange(value);
                                setFreightOpen(false);
                                freightToggle.current?.focus();
                              }}
                            />
                          )}
                        </div>
                      </div>
                    )}
                  </form.Field>
                  {number("bag", "Sacola por unidade")}
                  {number("profit", "Lucro desejado")}
                  <p className="hint">
                    <Info />
                    Use valores por unidade. O lucro é um percentual do preço de venda.
                  </p>
                </>
              ) : active === 1 ? (
                <>
                  <p className="hint">
                    <Percent />
                    Informe as taxas que incidem sobre o preço de venda.
                  </p>
                  {extras("rates")}
                </>
              ) : (
                <>
                  <div className="wide">{number("revenue", "Faturamento mensal previsto")}</div>
                  <p className="hint">
                    <Info />
                    Os custos fixos mensais são divididos pelo faturamento previsto da loja. A
                    cobertura depende de atingir essa previsão.
                  </p>
                  {extras("fixed")}
                </>
              )}
            </div>
            <footer className="form-footer">
              <button type="button" onClick={() => confirmChange("product")}>
                <RotateCcw />
                Limpar produto
              </button>
              <button type="button" onClick={() => confirmChange("all")}>
                Limpar tudo
              </button>
            </footer>
          </form>
          <div className="comparison-action">
            <button type="button" aria-describedby="comparison-availability" disabled>
              Iniciar comparação
            </button>
            <span id="comparison-availability">Em breve</span>
          </div>
          <form.Subscribe selector={(s) => s.values}>
            {(values) => <Summary draft={values} />}
          </form.Subscribe>
        </section>
        <aside className="comparison-results" aria-labelledby="comparison-results-title">
          <h2 id="comparison-results-title">Resultados da comparação</h2>
          <div className="comparison-empty">
            <span className="comparison-icon">
              <Search aria-hidden="true" />
            </span>
            <h3>Nenhuma comparação realizada</h3>
            <p>Os preços e fornecedores encontrados aparecerão aqui.</p>
          </div>
        </aside>
      </main>
      <dialog ref={help}>
        <button
          type="button"
          className="close"
          aria-label="Fechar"
          onClick={() => help.current?.close()}
        >
          <X />
        </button>
        <h2>Como funciona</h2>
        <p>
          Em Produto, informe a compra, o frete e a sacola por unidade. Para calcular só o ponto de
          equilíbrio, deixe o lucro em branco.
        </p>
        <p>
          Em Variáveis, inclua taxas sobre a venda. Em Fixos, some as despesas mensais e informe o
          faturamento previsto da loja.
        </p>
        <p>
          Dividimos o custo unitário pela parcela que sobra de 100% após taxas, rateio dos fixos e
          lucro desejado. Arredondamos o preço para cima ao centavo.
        </p>
        <p>
          A margem de contribuição é o que sobra da venda após os custos do produto e as taxas. Ela
          cobre os fixos e o lucro. A estimativa depende das vendas reais.
        </p>
        <p>Os dados ficam apenas neste navegador.</p>
      </dialog>
      <dialog ref={reset} aria-labelledby="confirm-title">
        <h2 id="confirm-title">{label}?</h2>
        <p>
          {action === "product"
            ? "Apenas a aba Produto será limpa. Variáveis e fixos serão mantidos."
            : action === "all"
              ? "Todo o formulário será zerado, incluindo variáveis e fixos."
              : "O cálculo selecionado substituirá o rascunho atual, incluindo taxas e fixos. O rascunho não entrará no histórico."}{" "}
          {typeof action === "string" && (
            <form.Subscribe selector={(s) => s.values}>
              {(values) =>
                calculate(values).price
                  ? "O cálculo atual ficará no histórico."
                  : "O cálculo incompleto ou inválido não entrará no histórico."
              }
            </form.Subscribe>
          )}
        </p>
        <div className="actions">
          <button type="button" onClick={() => reset.current?.close()}>
            Cancelar
          </button>
          <button type="button" onClick={applyChange}>
            {label}
          </button>
        </div>
      </dialog>
    </>
  );
}
function FreightCalculator({ apply }: { apply: (value: string) => void }) {
  const [total, setTotal] = useState("");
  const [quantity, setQuantity] = useState("1");
  const { value, rounded, error } = unitFreight(total, quantity);
  const validQuantity = validUnitCount(quantity);

  return (
    <div className="freight-calculator">
      <Numeric title="Frete total" value={total} change={setTotal} />
      <label>
        Quantidade de unidades
        <input
          inputMode="numeric"
          aria-invalid={!validQuantity}
          aria-describedby={!validQuantity ? "freight-preview" : undefined}
          value={quantity}
          onChange={(e) => setQuantity(e.target.value)}
        />
      </label>
      <div className="freight-preview" id="freight-preview" role="status">
        {value !== undefined ? (
          <>
            <p>Prévia de R$ {value} por unidade</p>
            {rounded && (
              <small>Valor arredondado para cima ao centavo para cobrir o frete total.</small>
            )}
          </>
        ) : (
          <p className={total && error ? "invalid" : undefined}>{error}</p>
        )}
      </div>
      <button
        className="freight-apply"
        type="button"
        disabled={value === undefined}
        onClick={() => {
          if (value !== undefined) apply(value);
        }}
      >
        Usar valor
      </button>
    </div>
  );
}
function Numeric({
  title,
  value,
  change,
  percent = false,
}: {
  title: string;
  value: string;
  change: (v: string) => void;
  percent?: boolean;
}) {
  return (
    <label>
      {title}
      <span className="input">
        {!percent && <span>R$</span>}
        <input
          id={title === "Preço de compra" ? "purchase-price" : undefined}
          inputMode="decimal"
          placeholder="0,00"
          aria-label={title}
          aria-invalid={!valid(value)}
          value={value}
          onChange={(e) => change(e.target.value)}
        />
        {percent && <span>%</span>}
      </span>
      {!valid(value) && <small className="invalid">Use o formato 0,00</small>}
    </label>
  );
}
