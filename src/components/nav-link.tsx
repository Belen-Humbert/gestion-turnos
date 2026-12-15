"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

// Enlace del menú que se marca cuando es la sección actual. «Inicio» (/admin, /paciente) solo cuenta si es exacto.
export function NavLink({
  href,
  variant,
  children,
}: {
  href: string;
  variant: "side" | "bottom";
  children: React.ReactNode;
}) {
  const path = usePathname();
  const root = href === "/admin" || href === "/paciente";
  const active = root ? path === href : path === href || path.startsWith(`${href}/`);
  const cls =
    variant === "side"
      ? `relative flex min-h-[46px] items-center gap-3 rounded-xl px-3 text-[15px] font-bold transition hover:bg-lima-claro hover:text-verde-oscuro ${
          active ? "bg-lima-claro text-verde-oscuro before:absolute before:inset-y-2 before:left-0 before:w-1 before:rounded-full before:bg-lima" : "text-[#44524d]"
        }`
      : `relative flex min-h-12 min-w-[64px] flex-1 shrink-0 flex-col items-center justify-center gap-0.5 text-xs font-bold ${
          active ? "text-verde-oscuro after:absolute after:top-0 after:h-1 after:w-8 after:rounded-full after:bg-lima" : "text-suave"
        }`;
  return (
    <Link href={href} aria-current={active ? "page" : undefined} className={cls}>
      {children}
    </Link>
  );
}
