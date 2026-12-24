import { CheckboxField } from "./checkbox-field";

/** A set of checkboxes sharing one field name, for choosing which branches or treatments apply. */
export function CheckboxGroup({
  legend,
  name,
  options,
  selected,
  emptyText,
}: {
  legend: string;
  name: string;
  options: { id: string; label: string }[];
  selected: string[];
  emptyText: string;
}) {
  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="text-sm font-medium">{legend}</legend>
      {options.length === 0 ? (
        <p className="text-sm text-navy/70">{emptyText}</p>
      ) : (
        options.map((o) => (
          <CheckboxField
            key={`${o.id}:${selected.includes(o.id)}`}
            name={name}
            value={o.id}
            label={o.label}
            defaultChecked={selected.includes(o.id)}
          />
        ))
      )}
    </fieldset>
  );
}
