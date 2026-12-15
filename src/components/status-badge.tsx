import { BlockIcon, CheckCircleIcon, FlagIcon } from "@/components/icons";
import { STATUS_LABEL, type PatientStatus } from "@/lib/patients";

const STYLE: Record<PatientStatus, string> = {
  active: "bg-verde-claro text-verde-oscuro",
  discharged: "bg-violeta text-violeta-texto",
  blocked: "bg-[#e9ecea] text-[#44524d]",
};

// Mismo color que la etiqueta, para los círculos con la inicial del paciente.
export const AVATAR_STYLE: Record<PatientStatus, string> = {
  active: "bg-verde-claro text-verde-oscuro ring-verde",
  discharged: "bg-violeta text-violeta-texto ring-[#8b78d6]",
  blocked: "bg-[#e9ecea] text-[#44524d] ring-[#9aa5a0]",
};

const ICON: Record<PatientStatus, (p: { size?: number }) => React.JSX.Element> = {
  active: CheckCircleIcon,
  discharged: FlagIcon,
  blocked: BlockIcon,
};

export function StatusBadge({ status }: { status: PatientStatus }) {
  const Icon = ICON[status];
  return (
    <span className={`inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-extrabold ${STYLE[status]}`}>
      <Icon size={19} />
      {STATUS_LABEL[status]}
    </span>
  );
}

// El paciente todavía no creó su contraseña: no la usa y no pasa nada, Ana le lleva todo igual.
export function NoAppChip() {
  return (
    <span className="shrink-0 rounded-full bg-white px-2 py-0.5 text-[11px] font-extrabold text-suave ring-1 ring-borde">
      Sin la app
    </span>
  );
}
