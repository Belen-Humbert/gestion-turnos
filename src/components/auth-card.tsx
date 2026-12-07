import { Credit, Logo } from "./logo";

export function AuthCard({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <main className="flex flex-1 items-center justify-center px-5 py-10">
      <div className="w-full max-w-[420px] overflow-hidden rounded-[22px] border border-borde bg-white p-7 shadow-sm">
        <div aria-hidden="true" className="-mx-7 -mt-7 mb-6 h-1.5 bg-lima" />
        <div className="mb-6 flex flex-col items-center gap-2 text-center">
          <Logo size={64} />
          <span className="text-lg font-extrabold leading-tight">Consultorio de Ana</span>
        </div>
        <h1 className="text-2xl font-extrabold">{title}</h1>
        {subtitle ? <p className="mt-1 text-[15px] font-semibold text-suave">{subtitle}</p> : null}
        <div className="mt-6">{children}</div>
        <Credit className="mt-6" />
      </div>
    </main>
  );
}
