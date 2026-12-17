import { createColumnHelper, tableFeatures, useTable } from "@tanstack/react-table";
import type { Decimal } from "decimal.js";
import { ChevronDown, TrendingUp } from "lucide-react";
import { useMemo } from "react";
import { calculate, type Draft } from "./pricing";

const features = tableFeatures({});
const helper = createColumnHelper<typeof features, { label: string; amount: string }>();
const columns = helper.columns([helper.accessor("label", {}), helper.accessor("amount", {})]);
const fmt = (v?: Decimal) =>
  (v?.toFixed(2) ?? "0.00").replace(".", ",").replace(/\B(?=(\d{3})+,)/g, ".");
const money = (v?: Decimal) => `R$ ${fmt(v)}`;
export function Summary({ draft }: { draft: Draft }) {
  const result = useMemo(() => calculate(draft), [draft]);
  const data = useMemo(
    () => [
      { label: "Custo do produto com frete e sacola", amount: money(result.base) },
      { label: "Taxas variáveis", amount: money(result.variable) },
      { label: "Parcela dos custos fixos", amount: money(result.share) },
      { label: "Lucro estimado", amount: money(result.profit) },
    ],
    [result],
  );
  const table = useTable({ features, columns, data });
  return (
    <div className="result">
      <svg className="wave" viewBox="0 0 340 220" aria-hidden="true">
        {Array.from({ length: 29 }, (_, i) => i * 5).map((y) => (
          <path key={y} d={`M ${y} 260 C 130 ${180 - y}, 225 ${260 - y}, 370 ${-35 + y / 3}`} />
        ))}
      </svg>
      <div className="metrics" aria-live="polite">
        <div>
          <span className="caption">
            <TrendingUp />
            Preço de venda sugerido
          </span>
          <strong>{result.error ? "—" : money(result.price)}</strong>
        </div>
        <div>
          <span className="caption">Margem de contribuição</span>
          <div className="contribution">
            {result.error ? "—" : money(result.contribution)}
            <span>{result.error ? "—" : `${fmt(result.percent)}%`}</span>
          </div>
        </div>
      </div>
      {result.error ? (
        <p role="alert">{result.error}</p>
      ) : (
        <details>
          <summary>
            Ver composição do preço <ChevronDown />
          </summary>
          <table>
            <tbody>
              {table.getRowModel().rows.map((row) => (
                <tr key={row.id}>
                  {row.getAllCells().map((cell) => (
                    <td key={cell.id}>
                      <table.FlexRender cell={cell} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </details>
      )}
    </div>
  );
}
