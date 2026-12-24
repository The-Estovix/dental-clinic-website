"use client";

import { useRef, useState, useTransition, type ReactNode } from "react";
import { GripVertical } from "lucide-react";
import { motion } from "motion/react";
import { reorderRows } from "@/app/dashboard/(shell)/actions";

export type SortableItem = { id: string; label: string; content: ReactNode };

export function moveItem<T>(list: T[], from: number, to: number) {
  if (
    from < 0 ||
    from >= list.length ||
    to < 0 ||
    to >= list.length ||
    from === to
  )
    return list;
  const next = [...list];
  next.splice(to, 0, next.splice(from, 1)[0]);
  return next;
}

/**
 * A list the admin can reorder by dragging or with the Move up and Move down buttons
 * (buttons keep it usable by keyboard and on touch screens). The order saves as soon as it changes.
 */
export function SortableList({
  table,
  items,
}: {
  table: string;
  items: SortableItem[];
}) {
  const [order, setOrder] = useState(items);
  const [seen, setSeen] = useState(items);
  const [dragging, setDragging] = useState<string | null>(null);
  const [dropTarget, setDropTarget] = useState<string | null>(null);
  const saving = useRef(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [pending, start] = useTransition();

  // Rows added or removed on the server replace the local order.
  if (seen !== items) {
    setSeen(items);
    setOrder(items);
  }

  function move(from: number, to: number) {
    if (saving.current || pending || from < 0 || from >= order.length) return;
    const next = moveItem(order, from, to);
    if (next === order) return;
    const previous = order;
    saving.current = true;
    setOrder(next);
    setError(null);
    setSaved(false);
    start(async () => {
      try {
        const result = await reorderRows(
          table,
          next.map((item) => item.id),
        );
        if (!result.ok) {
          setOrder(previous);
          setError(result.error);
        } else {
          setSaved(true);
        }
      } catch {
        setOrder(previous);
        setError("Could not save the new order. Try again.");
      } finally {
        saving.current = false;
      }
    });
  }

  const resetDrag = () => {
    setDragging(null);
    setDropTarget(null);
  };

  return (
    <div className="flex flex-col gap-3">
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
      {(pending || saved) && (
        <p role="status" className="text-sm text-navy/80">
          {pending ? "Saving order…" : "Order saved."}
        </p>
      )}
      <ol aria-busy={pending} className="flex flex-col gap-3">
        {order.map((item, index) => (
          <motion.li
            key={item.id}
            layout="position"
            transition={{ layout: { duration: 0.2, ease: "easeOut" } }}
            draggable={!pending}
            onDragStartCapture={(event) => {
              if (pending) {
                event.preventDefault();
                return;
              }
              if (event.dataTransfer) {
                event.dataTransfer.effectAllowed = "move";
                event.dataTransfer.setData("text/plain", item.id);
              }
              setDragging(item.id);
            }}
            onDragOver={(event) => {
              if (dragging === null || pending) return;
              event.preventDefault();
              if (event.dataTransfer) event.dataTransfer.dropEffect = "move";
              setDropTarget(item.id);
            }}
            onDrop={(event) => {
              if (dragging !== null) {
                event.preventDefault();
                move(
                  order.findIndex((row) => row.id === dragging),
                  index,
                );
              }
              resetDrag();
            }}
            onDragEndCapture={resetDrag}
            className="flex items-center gap-2 rounded-card border border-line bg-surface p-3 sm:gap-3 sm:p-4 data-[dragging=true]:opacity-50 data-[drop-target=true]:border-accent data-[drop-target=true]:ring-2 data-[drop-target=true]:ring-accent/30"
            data-dragging={dragging === item.id}
            data-drop-target={dragging !== item.id && dropTarget === item.id}
          >
            <GripVertical
              aria-hidden="true"
              className="hidden size-5 shrink-0 cursor-grab text-navy/60 sm:block"
            />
            <div className="flex flex-col gap-1">
              <button
                type="button"
                aria-label={`Move ${item.label} up`}
                disabled={index === 0 || pending}
                onClick={() => move(index, index - 1)}
                className="grid min-h-9 min-w-9 place-items-center rounded-control border border-line text-sm hover:bg-tint disabled:opacity-40"
              >
                ↑
              </button>
              <button
                type="button"
                aria-label={`Move ${item.label} down`}
                disabled={index === order.length - 1 || pending}
                onClick={() => move(index, index + 1)}
                className="grid min-h-9 min-w-9 place-items-center rounded-control border border-line text-sm hover:bg-tint disabled:opacity-40"
              >
                ↓
              </button>
            </div>
            <div className="min-w-0 flex-1">{item.content}</div>
          </motion.li>
        ))}
      </ol>
    </div>
  );
}
