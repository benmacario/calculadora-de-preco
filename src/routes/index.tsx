import { useForm } from "@tanstack/react-form";
import { createFileRoute } from "@tanstack/react-router";
import {
  Box,
  CheckCheck,
  CircleHelp,
  Info,
  Percent,
  Plus,
  RotateCcw,
  Store,
  Tag,
  Trash2,
  X,
} from "lucide-react";
import { useRef, useState } from "react";
import { type Charge, type Draft, emptyDraft, valid } from "../pricing";
import { Summary } from "../Summary";
import { useDraft } from "../storage";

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
  return <Calculator initial={data?.initial ?? emptyDraft} save={data?.save} />;
}

function Calculator({ initial, save }: { initial: Draft; save?: (v: Draft) => Promise<void> }) {
  const [active, setActive] = useState(0);
  const [failed, setFailed] = useState(!save);
  const help = useRef<HTMLDialogElement>(null);
  const reset = useRef<HTMLDialogElement>(null);
  function persist(v: Draft) {
    save?.(v).then(
      () => setFailed(false),
      () => setFailed(true),
    );
  }
  const form = useForm({
    defaultValues: initial,
    listeners: { onChange: ({ formApi }) => persist(formApi.state.values) },
  });
  function number(name: "cost" | "freight" | "bag" | "profit" | "revenue", title: string) {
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
          <div className="status" role="status">
            {!failed && <CheckCheck />}
            {failed ? "Não foi possível salvar" : "Salvo neste dispositivo"}
          </div>
          <button className="help" type="button" onClick={() => help.current?.showModal()}>
            <CircleHelp aria-label="Ajuda" />
            <span>Como funciona</span>
          </button>
        </div>
      </header>
      <main className="wrap">
        <section>
          <div className="heading">
            <h1>Calculadora de preço</h1>
            <button className="clear" type="button" onClick={() => reset.current?.showModal()}>
              <RotateCcw />
              Limpar
            </button>
          </div>
          <p className="subtitle">
            Calcule o preço de venda e a margem de contribuição do seu produto.
          </p>
          <form onSubmit={(e) => e.preventDefault()}>
            <div className="tabs">
              {tabs.map(([label, Icon], i) => (
                <button
                  type="button"
                  aria-pressed={active === i}
                  key={label}
                  onClick={() => setActive(i)}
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
                  {number("freight", "Frete por unidade")}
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
          </form>
          <form.Subscribe selector={(s) => s.values}>
            {(values) => <Summary draft={values} />}
          </form.Subscribe>
        </section>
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
      <dialog ref={reset}>
        <h2>Limpar calculadora?</h2>
        <p>Os dados deste produto, as taxas e os custos fixos serão apagados deste navegador.</p>
        <div className="actions">
          <button type="button" onClick={() => reset.current?.close()}>
            Cancelar
          </button>
          <button
            type="button"
            onClick={() => {
              form.reset(emptyDraft);
              persist(emptyDraft);
              setActive(0);
              reset.current?.close();
            }}
          >
            Limpar tudo
          </button>
        </div>
      </dialog>
    </>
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
