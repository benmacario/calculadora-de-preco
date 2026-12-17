import { createCollection, localStorageCollectionOptions } from "@tanstack/react-db";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { remember, type Snapshot } from "./historyData";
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
  const recent = useRef(items);
  const timer = useRef<number | undefined>(undefined);
  const pending = useRef<Draft | undefined>(undefined);
  const revision = useRef(0);
  function write(values: Draft) {
    const id = ++revision.current;
    store?.save(values, recent.current).then(
      () => {
        if (id === revision.current) setFailed(false);
      },
      () => {
        if (id === revision.current) setFailed(true);
      },
    );
  }
  function flush(values: Draft) {
    window.clearTimeout(timer.current);
    pending.current = undefined;
    const next = remember(recent.current, values);
    if (next === recent.current) return;
    recent.current = next;
    setItems(next);
    write(values);
  }
  function persist(values: Draft) {
    write(values);
    pending.current = values;
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => flush(values), 1000);
  }
  const onHide = useEffectEvent(() => {
    if (pending.current) flush(pending.current);
  });
  useEffect(() => {
    function beforeHide() {
      onHide();
    }
    window.addEventListener("pagehide", beforeHide);
    return () => {
      window.removeEventListener("pagehide", beforeHide);
      window.clearTimeout(timer.current);
    };
  }, []);
  return { failed, items, persist, flush };
}
