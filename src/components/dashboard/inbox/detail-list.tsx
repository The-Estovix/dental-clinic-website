type Item = {
  label: string;
  value?: string | null;
  href?: string;
};

/** Label and value pairs for a request. Empty values show a dash; user text keeps its line breaks. */
export function DetailList({ items }: { items: Item[] }) {
  return (
    <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
      {items.map(({ label, value, href }) => (
        <div key={label}>
          <dt className="text-sm text-navy/80">{label}</dt>
          <dd className="mt-0.5 break-words whitespace-pre-line">
            {value ? (
              href ? (
                <a href={href} className="underline underline-offset-4">
                  {value}
                </a>
              ) : (
                value
              )
            ) : (
              "–"
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}
