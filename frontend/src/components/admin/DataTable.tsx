import React from "react";

export type Column<T> = {
  key: string;
  header: string;
  render: (row: T) => React.ReactNode;
};

export function DataTable<T>({
  columns,
  rows,
  rowKey,
}: {
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string;
}) {
  return (
    <div className="overflow-x-auto rounded-lg border border-[#e5e2dc] bg-white">
      <table className="w-full border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-[#e5e2dc] bg-[#fafaf9] text-xs font-semibold text-[#71717a]">
            {columns.map((c) => (
              <th key={c.key} className="whitespace-nowrap px-4 py-3">
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={rowKey(row)} className="border-b border-[#e5e2dc] last:border-b-0 hover:bg-[#fafaf9]">
              {columns.map((c) => (
                <td key={c.key} className="px-4 py-3 align-middle">
                  {c.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
