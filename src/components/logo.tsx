import Image from "next/image";

// Logo de Ana (sin el nombre de su emprendimiento), pensado para mostrarse chico.
export function Logo({ size = 40 }: { size?: number }) {
  return <Image src="/logo-ana.png" alt="" width={size} height={size} priority className="shrink-0" />;
}
