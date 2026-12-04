import React from "react";

export function EmptyState({
  title = "Chưa có dữ liệu",
  description,
  action,
}: {
  title?: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="rounded-lg border border-dashed border-[#d6d3cd] bg-white p-10 text-center">
      <h3 className="text-base font-semibold text-[#18181b]">{title}</h3>
      {description ? <p className="mt-1 text-sm text-[#71717a]">{description}</p> : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}
