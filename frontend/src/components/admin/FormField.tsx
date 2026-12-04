import React from "react";

export function FormField({
  id,
  label,
  error,
  hint,
  required,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="mb-4">
      <label htmlFor={id} className="mb-1.5 block text-xs font-semibold text-[#18181b]">
        {label} {required ? <span className="text-red-600">*</span> : null}
      </label>
      {children}
      {hint && !error ? <p className="mt-1 text-xs text-[#71717a]">{hint}</p> : null}
      {error ? <p role="alert" className="mt-1 text-xs font-medium text-red-700">{error}</p> : null}
    </div>
  );
}
