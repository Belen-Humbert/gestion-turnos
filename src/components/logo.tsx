import Image from "next/image";

// Logo de Ana (sin el nombre de su emprendimiento), pensado para mostrarse chico.
export function Logo({ size = 40 }: { size?: number }) {
  return <Image src="/logo-ana.png" alt="" width={size} height={size} priority className="shrink-0" />;
}

// Firma del estudio, chica y discreta.
export function Credit({ className = "" }: { className?: string }) {
  return (
    <p className={`text-center text-[11px] font-semibold leading-snug text-suave ${className}`}>
      Hecho por{" "}
      <a href="https://sushisoftwarestudio.com.ar" target="_blank" rel="noopener noreferrer" className="font-bold underline-offset-2 hover:underline">
        Sushi Software Studio
      </a>{" "}
      | Software Lavallino
    </p>
  );
}
