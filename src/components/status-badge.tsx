import { BlockIcon, CheckCircleIcon, ClockIcon, FlagIcon } from "@/components/icons";
import { STATUS_LABEL, type PatientStatus } from "@/lib/patients";

const STYLE: Record<PatientStatus, string> = {
  active: "bg-verde-claro text-verde-oscuro",
  invited: "bg-amarillo text-[#5e3f00]",
  discharged: "bg-violeta text-violeta-texto",
  blocked: "bg-[#e9ecea] text-[#44524d]",
};

// Mismo color que la etiqueta, para los círculos con la inicial del paciente.
export const AVATAR_STYLE: Record<PatientStatus, string> = {
  active: "bg-verde-claro text-verde-oscuro ring-verde",
  invited: "bg-amarillo text-[#5e3f00] ring-[#c58a00]",
  discharged: "bg-violeta text-violeta-texto ring-[#8b78d6]",
  blocked: "bg-[#e9ecea] text-[#44524d] ring-[#9aa5a0]",
};

const ICON: Record<PatientStatus, (p: { size?: number }) => React.JSX.Element> = {
  active: CheckCircleIcon,
  invited: ClockIcon,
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
