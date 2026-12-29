import { choiceFor, TIME_SLOTS } from "@/lib/insights/choices";

export const inputStyle = "w-full rounded-2xl bg-lilac px-4 py-3 text-ink";

// One answer, edited the way the form asked it
export function Answer({
  label,
  value,
  changed,
  onChange,
}: {
  label: string;
  value: string;
  changed: boolean;
  onChange: (value: string) => void;
}) {
  const ring = changed ? "ring-2 ring-marigold" : "";
  const choice = choiceFor(label);

  if (choice?.many) {
    const picked = value.split(", ").filter(Boolean);
    // Anything typed by hand in the form stays on show
    const options = [...choice.options, ...picked.filter((p) => !choice.options.includes(p))];
    return (
      <fieldset className={`rounded-2xl sm:col-span-2 ${ring}`}>
        <legend className="text-[0.95rem] text-ink-muted">{label}</legend>
        <div className="mt-1 flex flex-wrap gap-2">
          {options.map((option) => {
            const on = picked.includes(option);
            return (
              <button
                key={option}
                type="button"
                aria-pressed={on}
                onClick={() => onChange(options.filter((o) => (o === option ? !on : picked.includes(o))).join(", "))}
                className="rounded-full bg-lilac px-4 py-2 text-ink aria-pressed:bg-purple aria-pressed:text-white"
              >
                {on && "✓ "}
                {option}
              </button>
            );
          })}
        </div>
      </fieldset>
    );
  }

  if (/^time slot/i.test(label)) {
    // The whole answer stays editable; the common hours add or remove themselves
    const slots = value.split(",").map((s) => s.trim()).filter(Boolean);
    return (
      <div className="sm:col-span-2">
        <label className="block text-[0.95rem] text-ink-muted">
          {label}
          <textarea
            rows={1}
            className={`mt-1 block field-sizing-content ${inputStyle} ${ring}`}
            value={value}
            onChange={(e) => onChange(e.target.value)}
          />
        </label>
        <div className="mt-2 flex flex-wrap gap-2">
          {TIME_SLOTS.map((slot) => {
            const on = slots.includes(slot);
            return (
              <button
                key={slot}
                type="button"
                aria-pressed={on}
                onClick={() => onChange((on ? slots.filter((s) => s !== slot) : [...slots, slot]).join(", "))}
                className="rounded-full bg-lilac px-3 py-1.5 text-sm text-ink aria-pressed:bg-purple aria-pressed:text-white"
              >
                {slot}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <label className="block text-[0.95rem] text-ink-muted">
      {label}
      {choice ? (
        <select className={`mt-1 block ${inputStyle} ${ring}`} value={value} onChange={(e) => onChange(e.target.value)}>
          <option value="">Not answered</option>
          {[...choice.options, ...(value && !choice.options.includes(value) ? [value] : [])].map((option) => (
            <option key={option}>{option}</option>
          ))}
        </select>
      ) : (
        <input
          className={`mt-1 block ${inputStyle} ${ring}`}
          inputMode={/pay ₹|phone|number of|leave days|^years/i.test(label) ? "numeric" : undefined}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
    </label>
  );
}
