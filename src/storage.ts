import { createCollection, localStorageCollectionOptions } from "@tanstack/react-db";
import { useQuery } from "@tanstack/react-query";
import { useRef, useState } from "react";
import type { Snapshot } from "./historyData";
import { type Draft, emptyDraft } from "./pricing";

type Entry = { id: string; values: Draft; history?: Snapshot[] };
async function openDraft() {
  const db = createCollection(
    localStorageCollectionOptions({
      storageKey: "precifica-v1",
      getKey: (row: Entry) => row.id,
    }),
  );
  await db.preload();
  const entry = db.get("current");
  const initial = entry?.values ?? emptyDraft;
  const history = entry?.history ?? [];
  async function save(values: Draft, items: Snapshot[]) {
    const tx = db.has("current")
      ? db.update("current", (row) => {
          row.values = values;
          row.history = items;
        })
      : db.insert({ id: "current", values, history: items });
    await tx.when("settled");
  }
  return { initial, save, history };
}
export function useDraft() {
  return useQuery({
    queryKey: ["local-draft"],
    queryFn: openDraft,
    networkMode: "always",
    retry: false,
    staleTime: Infinity,
    gcTime: 0,
  });
}

export function useHistory(store?: Awaited<ReturnType<typeof openDraft>>) {
  const [failed, setFailed] = useState(!store);
  const [items, setItems] = useState(store?.history ?? []);
  const revision = useRef(0);
  // Salva rascunho e histórico na mesma transação da coleção local.
  function persist(values: Draft, history: Snapshot[] = items) {
    setItems(history);
    const id = ++revision.current;
    store?.save(values, history).then(
      () => {
        if (id === revision.current) setFailed(false);
      },
      () => {
        if (id === revision.current) setFailed(true);
      },
    );
  }
  return { failed, items, persist };
}
