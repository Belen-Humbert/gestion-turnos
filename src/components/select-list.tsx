"use client";

import { useEffect, useId, useRef, useState } from "react";

export type SelectOption = { value: string; label: string; disabled?: boolean; hint?: string };

// Menú desplegable de la app: mismo estilo que el buscador de pacientes (esquinas redondeadas,
// resaltado en lima al pasar). Lleva el valor elegido al formulario con un input oculto.
export function SelectList({
  name,
  options,
  placeholder,
  label,
  defaultValue = "",
}: {
  name: string;
  options: SelectOption[];
  placeholder: string;
  label: string;
  defaultValue?: string;
}) {
  const [value, setValue] = useState(defaultValue);
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const listId = useId();
  const chosen = options.find((o) => o.value === value);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);

  const move = (dir: 1 | -1) => {
    const items = Array.from(root.current?.querySelectorAll<HTMLButtonElement>("[role=option] button:not(:disabled)") ?? []);
    const i = items.indexOf(document.activeElement as HTMLButtonElement);
    items[(i + dir + items.length) % items.length]?.focus();
  };

  return (
    <div
      ref={root}
      className="relative"
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          setOpen(false);
          root.current?.querySelector<HTMLButtonElement>("button[aria-haspopup]")?.focus();
        } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
          e.preventDefault();
          if (!open) setOpen(true);
          else move(e.key === "ArrowDown" ? 1 : -1);
        }
      }}
    >
      <input type="hidden" name={name} value={value} />
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={`${label}: ${chosen?.label ?? placeholder}`}
        onClick={() => setOpen((o) => !o)}
        className={`flex h-12 w-full items-center justify-between gap-2 rounded-xl border-[1.5px] bg-white px-3.5 text-left text-[15px] font-semibold transition hover:border-lima ${open ? "border-lima" : "border-borde"}`}
      >
        <span className={`truncate ${chosen ? "" : "text-suave"}`}>{chosen?.label ?? placeholder}</span>
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" className={`shrink-0 text-suave transition-transform ${open ? "rotate-180" : ""}`}>
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>
      {open ? (
        <ul id={listId} role="listbox" aria-label={label} className="absolute left-0 right-0 top-full z-30 mt-1.5 flex max-h-64 flex-col gap-1 overflow-y-auto rounded-xl border-[1.5px] border-borde bg-white p-1.5 shadow-lg">
          {[{ value: "", label: placeholder } as SelectOption, ...options].map((o) => {
            const on = o.value === value;
            return (
              <li key={o.value || "none"} role="option" aria-selected={on} aria-disabled={o.disabled}>
                <button
                  type="button"
                  disabled={o.disabled}
                  onClick={() => {
                    setValue(o.value);
                    setOpen(false);
                  }}
                  className={`flex min-h-11 w-full items-center justify-between gap-3 rounded-lg px-3 text-left text-[15px] font-bold transition-all duration-150 disabled:cursor-not-allowed disabled:opacity-50 ${
                    on ? "bg-lima-claro text-verde-oscuro ring-1 ring-lima" : "hover:translate-x-1 hover:bg-lima-claro hover:text-verde-oscuro disabled:hover:translate-x-0 disabled:hover:bg-transparent"
                  } ${o.value === "" && !on ? "text-suave" : ""}`}
                >
                  {o.label}
                  {o.hint ? <span className="text-xs font-semibold text-suave">{o.hint}</span> : null}
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
