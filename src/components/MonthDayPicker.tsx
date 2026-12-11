import { MONTH_NAMES, type MonthDay } from "@/lib/dates";

/** Month + day selects named `${prefix}Month` and `${prefix}Day`. Blank = not set. */
export function MonthDayPicker({ prefix, value }: { prefix: string; value?: MonthDay | null }) {
  return (
    <span className="inline" style={{ gap: 6 }}>
      <select name={`${prefix}Month`} defaultValue={value ? String(value.month + 1) : ""} aria-label="Month" style={{ width: 90 }}>
        <option value="">Month</option>
        {MONTH_NAMES.map((m, i) => (
          <option key={m} value={i + 1}>
            {m}
          </option>
        ))}
      </select>
      <select name={`${prefix}Day`} defaultValue={value ? String(value.day) : ""} aria-label="Day" style={{ width: 80 }}>
        <option value="">Day</option>
        {Array.from({ length: 31 }, (_, i) => (
          <option key={i + 1} value={i + 1}>
            {i + 1}
          </option>
        ))}
      </select>
    </span>
  );
}
