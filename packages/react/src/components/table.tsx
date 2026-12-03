import type { ReactNode } from "react";
import { cx } from "../lib/cx";

export type Column<T> = { key: string; header: ReactNode; render?: (row: T) => ReactNode; num?: boolean };
export function Table<T>({ columns, rows, rowKey }: { columns: Column<T>[]; rows: T[]; rowKey: (r: T) => string }) {
  return (
    <div className="fx-table-wrap">
      <table className="fx-table">
        <thead><tr>{columns.map((c) => <th key={c.key} className={cx(c.num && "fx-num")}>{c.header}</th>)}</tr></thead>
        <tbody>{rows.map((r) => <tr key={rowKey(r)}>{columns.map((c) => <td key={c.key} data-label={typeof c.header === "string" ? c.header : undefined} className={cx(c.num && "fx-num")}>{c.render ? c.render(r) : String((r as Record<string, unknown>)[c.key] ?? "")}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}
