"use client";

import { useState, useTransition, type ReactNode } from "react";
import { reorderRows } from "@/app/dashboard/(shell)/actions";

export type SortableItem = { id: string; label: string; content: ReactNode };

export function moveItem<T>(list: T[], from: number, to: number) {
  if (to < 0 || to >= list.length || from === to) return list;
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
  const [dragging, setDragging] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [pending, start] = useTransition();

  // Rows added or removed on the server replace the local order.
  if (seen !== items) {
    setSeen(items);
    setOrder(items);
  }

  function move(from: number, to: number) {
    if (pending) return;
    const next = moveItem(order, from, to);
    if (next === order) return;
    const previous = order;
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
      }
    });
  }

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
          <li
            key={item.id}
            draggable={!pending}
            onDragStart={() => setDragging(index)}
            onDragOver={(event) => event.preventDefault()}
            onDrop={() => {
              if (dragging !== null) move(dragging, index);
              setDragging(null);
            }}
            onDragEnd={() => setDragging(null)}
            className="flex items-center gap-3 rounded-card border border-line bg-surface p-4 data-[dragging=true]:opacity-50"
            data-dragging={dragging === index}
          >
            <div className="flex flex-col gap-1">
              <button
                type="button"
                aria-label={`Move ${item.label} up`}
                disabled={index === 0 || pending}
                onClick={() => move(index, index - 1)}
                className="rounded-control border border-line px-2 py-0.5 text-sm disabled:opacity-40"
              >
                ↑
              </button>
              <button
                type="button"
                aria-label={`Move ${item.label} down`}
                disabled={index === order.length - 1 || pending}
                onClick={() => move(index, index + 1)}
                className="rounded-control border border-line px-2 py-0.5 text-sm disabled:opacity-40"
              >
                ↓
              </button>
            </div>
            <div className="min-w-0 flex-1">{item.content}</div>
          </li>
        ))}
      </ol>
    </div>
  );
}
