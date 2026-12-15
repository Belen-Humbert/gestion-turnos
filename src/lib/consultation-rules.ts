// Nombres de motivos de consulta y de herramientas terapéuticas: se comparan sin tildes ni mayúsculas.
export const NAME_MIN = 2;
export const NAME_MAX = 60;

export function nameKey(raw: string): string {
  return raw
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

export type CleanName = { name: string; key: string };

// Acepta varios nombres separados por coma o salto de línea. Descarta vacíos, demasiado cortos o largos y repetidos.
export function parseNames(raw: string): CleanName[] {
  const seen = new Set<string>();
  const out: CleanName[] = [];
  for (const part of raw.split(/[,\n;]/)) {
    const name = part.replace(/\s+/g, " ").trim();
    if (name.length < NAME_MIN || name.length > NAME_MAX) continue;
    const key = nameKey(name);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ name: name.charAt(0).toUpperCase() + name.slice(1), key });
  }
  return out;
}
