"use client";
import type { ComponentProps, FormEvent } from "react";

export default function QueryForm(props: ComponentProps<"form">) {
  function omitEmpty(event: FormEvent<HTMLFormElement>) {
    for (const control of Array.from(event.currentTarget.elements)) {
      if ((control instanceof HTMLInputElement || control instanceof HTMLSelectElement) && control.name && !control.value) control.disabled = true;
    }
  }
  return (
    <form
      {...props}
      onSubmit={omitEmpty}
      onChange={(event) => {
        if (event.target instanceof HTMLSelectElement) {
          event.currentTarget.requestSubmit();
        }
      }}
    />
  );
}
