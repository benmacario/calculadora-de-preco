import { createCollection, localStorageCollectionOptions } from "@tanstack/react-db";
import { useQuery } from "@tanstack/react-query";
import { type Draft, emptyDraft } from "./pricing";

type Entry = { id: string; values: Draft };
async function openDraft() {
  const db = createCollection(
    localStorageCollectionOptions({
      storageKey: "precifica-v1",
      getKey: (row: Entry) => row.id,
    }),
  );
  await db.preload();
  const initial = db.get("current")?.values ?? emptyDraft;
  async function save(values: Draft) {
    const tx = db.has("current")
      ? db.update("current", (row) => {
          row.values = values;
        })
      : db.insert({ id: "current", values });
    await tx.when("settled");
  }
  return { initial, save };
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
