import { arrayMove } from "@dnd-kit/sortable";
import { useMutation } from "convex/react";
import { toast } from "sonner";
import { api } from "@convex/_generated/api";
import { errorMessage } from "@/lib/errorMessage";
import type { OutlineFeature, OutlineSection } from "@/lib/types";

function moveTo<T extends { _id: string }>(rows: T[], id: string, toIndex: number): T[] {
  const from = rows.findIndex((row) => row._id === id);
  return from === -1 ? rows : arrayMove(rows, from, toIndex);
}

/** Moves a section or feature to a new position. The outline changes right away, so a drop doesn't snap back. */
export function useMoves() {
  const section = useMutation(api.catalog.moveSection).withOptimisticUpdate((store, { id, toIndex }) => {
    const outline = store.getQuery(api.catalog.outline, {});
    if (outline) store.setQuery(api.catalog.outline, {}, moveTo(outline, id, toIndex));
  });
  const feature = useMutation(api.catalog.moveFeature).withOptimisticUpdate((store, { id, toIndex }) => {
    const outline = store.getQuery(api.catalog.outline, {});
    if (outline) store.setQuery(api.catalog.outline, {}, outline.map((s) => ({ ...s, features: moveTo(s.features, id, toIndex) })));
  });
  const onError = (err: unknown) => void toast.error(errorMessage(err));
  return {
    moveSection: (id: OutlineSection["_id"], toIndex: number) => void section({ id, toIndex }).catch(onError),
    moveFeature: (id: OutlineFeature["_id"], toIndex: number) => void feature({ id, toIndex }).catch(onError),
  };
}
