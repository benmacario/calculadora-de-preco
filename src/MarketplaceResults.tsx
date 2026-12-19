import { ExternalLink, Search } from "lucide-react";

type MarketplaceSource = "shopee" | "mercado-livre";

export type MarketplaceComparison = {
  query: string;
  checkedAt: string;
  needsRefinement: boolean;
  offers: { source: MarketplaceSource; title: string; priceCents: number; url: string }[];
  sources: { source: MarketplaceSource; status: "ok" | "unavailable" }[];
};

export type ComparisonState =
  | { status: "idle" }
  | { status: "loading" | "error"; query: string }
  | { status: "ready"; result: MarketplaceComparison };

const sourceNames: Record<MarketplaceSource, string> = {
  shopee: "Shopee",
  "mercado-livre": "Mercado Livre",
};
const currency = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

export function MarketplaceResults({
  comparison,
  currentQuery,
  onRetry,
}: {
  comparison: ComparisonState;
  currentQuery: string | null;
  onRetry?: () => void;
}) {
  const result = comparison.status === "ready" ? comparison.result : undefined;
  const query = result?.query ?? ("query" in comparison ? comparison.query : undefined);
  const unavailable = result?.sources.filter(({ status }) => status === "unavailable") ?? [];
  const allUnavailable = unavailable.length > 0 && unavailable.length === result?.sources.length;
  const failed = comparison.status === "error" || allUnavailable;
  const offers = result?.offers ?? [];
  const previous = query !== undefined && query !== currentQuery;

  return (
    <aside
      id="comparison-results"
      className="comparison-results"
      aria-labelledby="comparison-results-title"
    >
      <h2 id="comparison-results-title">Resultados da comparação</h2>
      <div
        role="status"
        className={comparison.status === "idle" ? "comparison-empty" : "comparison-status"}
      >
        {comparison.status === "idle" ? (
          <>
            <span className="comparison-icon">
              <Search aria-hidden="true" />
            </span>
            <h3>Nenhuma comparação realizada</h3>
            <p>As ofertas encontradas aparecerão aqui.</p>
          </>
        ) : (
          <>
            <p>
              {previous ? "Consulta anterior" : "Consulta"} <b>“{query}”</b>
            </p>
            {comparison.status === "loading" && <p>Buscando ofertas…</p>}
            {failed && <p>Não foi possível comparar os preços agora.</p>}
            {unavailable.length > 0 && (
              <p className="comparison-notice">
                {unavailable.length === 1 ? "Fonte indisponível" : "Fontes indisponíveis"}
                {" · "}
                {unavailable.map(({ source }) => sourceNames[source]).join(" e ")}
              </p>
            )}
            {result?.needsRefinement && !allUnavailable && (
              <p>Informe o modelo, a variante ou o código do produto para refinar a consulta.</p>
            )}
            {result && !allUnavailable && !result.needsRefinement && offers.length === 0 && (
              <p>
                {unavailable.length
                  ? "Nenhuma oferta encontrada na fonte consultada."
                  : "Nenhuma oferta encontrada para esta consulta."}
              </p>
            )}
            {offers.length > 0 && (
              <p>
                {offers.length} {offers.length === 1 ? "oferta encontrada" : "ofertas encontradas"}.
              </p>
            )}
          </>
        )}
      </div>
      {onRetry && failed && !previous && (
        <button className="comparison-retry" type="button" onClick={onRetry}>
          Tentar novamente
        </button>
      )}
      {offers.length > 0 && (
        <>
          <ul className="comparison-offers">
            {offers.map((offer) => (
              <li className="comparison-offer" key={`${offer.source}:${offer.url}`}>
                <p className="comparison-offer-source">{sourceNames[offer.source]}</p>
                <h3>{offer.title}</h3>
                <p className="comparison-offer-price">{currency.format(offer.priceCents / 100)}</p>
                <a href={offer.url} target="_blank" rel="noopener noreferrer">
                  Ver oferta
                  <span className="sr-only">
                    {" "}
                    de {offer.title} em {sourceNames[offer.source]} (nova aba)
                  </span>
                  <ExternalLink aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
          <p className="comparison-footnote">
            O preço anunciado pode mudar e não inclui frete. Confira a variante e o valor final no
            marketplace.
          </p>
        </>
      )}
    </aside>
  );
}
