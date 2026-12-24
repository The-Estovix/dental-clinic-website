import { vi } from "vitest";

// A recording stand-in for the Supabase client, for testing server actions without a database.
// Every query method returns the same builder; awaiting it calls `handler` with what was recorded.

export type Query = { table: string; calls: [string, unknown[]][] };
type Result = { data?: unknown; error?: unknown };

export const used = (q: Query, method: string) =>
  q.calls.some(([name]) => name === method);
export const argOf = (q: Query, method: string) =>
  q.calls.find(([name]) => name === method)?.[1][0];

export function createFakeDb(handler: (q: Query) => Result | undefined) {
  const queries: Query[] = [];
  const upload = vi.fn().mockResolvedValue({ error: null });
  const remove = vi.fn().mockResolvedValue({ error: null });

  const from = (table: string) => {
    const q: Query = { table, calls: [] };
    queries.push(q);
    const builder: unknown = new Proxy(
      {},
      {
        get: (_target, prop: string) => {
          if (prop === "then") {
            return (
              resolve: (v: Result) => unknown,
              reject: (e: unknown) => unknown,
            ) =>
              Promise.resolve({ data: null, error: null, ...handler(q) }).then(
                resolve,
                reject,
              );
          }
          return (...args: unknown[]) => {
            q.calls.push([prop, args]);
            return builder;
          };
        },
      },
    );
    return builder;
  };

  const storage = {
    from: () => ({
      upload,
      remove,
      getPublicUrl: (path: string) => ({
        data: {
          publicUrl: `http://x/storage/v1/object/public/images/${path}`,
        },
      }),
    }),
  };

  return {
    client: {
      from,
      storage,
      rpc: (name: string, args: unknown) => {
        const q: Query = { table: name, calls: [["rpc", [args]]] };
        queries.push(q);
        return Promise.resolve({ data: null, error: null, ...handler(q) });
      },
    },
    queries,
    upload,
    remove,
    writes: (table: string, method: "insert" | "update" | "delete") =>
      queries.filter((q) => q.table === table && used(q, method)),
  };
}

/** A real image file as far as the upload check is concerned (JPEG signature). */
export const jpeg = (name = "a.jpg") =>
  new File(
    [new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0])],
    name,
    {
      type: "image/jpeg",
    },
  );
