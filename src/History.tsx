import { ChevronDown, ChevronRight, CircleAlert, History as Clock, X } from "lucide-react";
import { useRef } from "react";
import type { Snapshot } from "./historyData";
import type { Draft } from "./pricing";
import "./history.css";

const date = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short" });

type HistoryProps = {
  items: Snapshot[];
  failed: boolean;
  restore: (draft: Draft) => void;
};

export function History({ items, failed, restore }: HistoryProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const status = failed ? "Não foi possível salvar" : "Salvo neste dispositivo";
  return (
    <>
      <button
        type="button"
        className="history-trigger"
        aria-haspopup="dialog"
        aria-label={`Histórico • ${status}`}
        data-failed={failed}
        onClick={() => {
          dialog.current?.showModal();
          dialog.current?.querySelector("ul")?.scrollTo(0, 0);
        }}
      >
        {failed ? <CircleAlert /> : <Clock />}
        <span className="history-status">{status}</span>
        <span className="history-short">{failed ? "Falha ao salvar" : "Histórico"}</span>
        <ChevronDown />
      </button>
      <dialog ref={dialog} className="history-dialog" aria-labelledby="history-title">
        <button
          type="button"
          className="close"
          aria-label="Fechar histórico"
          onClick={() => dialog.current?.close()}
        >
          <X />
        </button>
        <h2 id="history-title">Histórico</h2>
        {failed && (
          <p role="alert">
            Não foi possível salvar neste dispositivo. Ao recarregar, você pode perder as
            alterações.
          </p>
        )}
        <p>
          Só salvamos um cálculo válido no histórico quando você confirma a limpeza. Este
          dispositivo guarda até 30 cálculos distintos.
        </p>
        {items.length === 0 ? (
          <p>
            Histórico vazio. Use “Limpar produto” para começar outro cálculo com as mesmas taxas e
            custos fixos.
          </p>
        ) : (
          <>
            <p>
              Selecione um cálculo para restaurar. Ele substituirá o rascunho atual sem arquivá-lo.
              Para reaproveitar as taxas e os custos fixos, use “Limpar produto” após restaurar.
            </p>
            <ul>
              {items.map(({ draft, time, price }) => (
                <li key={time}>
                  <button
                    type="button"
                    onClick={() => {
                      dialog.current?.close();
                      restore(draft);
                    }}
                  >
                    <span>
                      {draft.name.trim() || "Produto sem nome"}
                      <time dateTime={new Date(time).toISOString()}>{date.format(time)}</time>
                    </span>
                    <span className="history-price">{price}</span>
                    <ChevronRight />
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
      </dialog>
    </>
  );
}
