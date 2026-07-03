"use client";

import { useState } from "react";

/**
 * Free-text tag/chip input. Type a value and press Enter or comma to add it.
 * Used for Colors.
 */
export default function TagInput({
  values,
  onChange,
  placeholder,
  accent = "magenta",
}: {
  values: string[];
  onChange: (next: string[]) => void;
  placeholder?: string;
  accent?: "magenta" | "sky";
}) {
  const [draft, setDraft] = useState("");

  const accentClasses =
    accent === "magenta"
      ? "border-magenta/30 bg-magenta/10 text-magenta"
      : "border-sky/30 bg-sky/10 text-sky";

  function commit(raw: string) {
    const v = raw.trim().replace(/,$/, "").trim();
    if (v && !values.some((x) => x.toLowerCase() === v.toLowerCase())) {
      onChange([...values, v]);
    }
    setDraft("");
  }

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {values.map((v) => (
          <span
            key={v}
            className={`chip ${accentClasses}`}
            onClick={() => onChange(values.filter((x) => x !== v))}
          >
            {v}
            <span aria-hidden className="text-current/60 font-bold">
              ×
            </span>
          </span>
        ))}
      </div>
      <input
        type="text"
        value={draft}
        onChange={(e) => {
          const val = e.target.value;
          if (val.endsWith(",")) commit(val);
          else setDraft(val);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            commit(draft);
          } else if (e.key === "Backspace" && !draft && values.length) {
            onChange(values.slice(0, -1));
          }
        }}
        onBlur={() => draft && commit(draft)}
        placeholder={placeholder}
        className="field-input mt-2"
      />
    </div>
  );
}
