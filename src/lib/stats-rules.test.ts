import { describe, expect, it } from "vitest";
import { ageBuckets, ageOf, parsePeriod, percent, periodStart } from "./stats-rules";

describe("stats-rules", () => {
  it("calcula la edad con el cumpleaños", () => {
    expect(ageOf("1990-12-15", "2026-12-15")).toBe(36);
    expect(ageOf("1990-12-16", "2026-12-15")).toBe(35);
    expect(ageOf("2030-01-01", "2026-12-15")).toBeNull();
    expect(ageOf("basura", "2026-12-15")).toBeNull();
  });
  it("agrupa por rango de edad", () => {
    const b = ageBuckets([10, 18, 25, 26, 70]);
    expect(b.find((x) => x.label === "18 a 25")?.count).toBe(2);
    expect(b.find((x) => x.label === "Más de 65")?.count).toBe(1);
    expect(b.reduce((s, x) => s + x.count, 0)).toBe(5);
  });
  it("inicio de cada período", () => {
    expect(periodStart("todo", "2026-12-15")).toBeNull();
    expect(periodStart("anio", "2026-12-15")).toBe("2026-01-01");
    expect(periodStart("mes", "2026-12-15")).toBe("2026-12-01");
    expect(periodStart("12m", "2026-12-15")).toBe("2026-01-01");
    expect(periodStart("12m", "2026-03-10")).toBe("2025-04-01");
  });
  it("período inválido cae en todo y el porcentaje no divide por cero", () => {
    expect(parsePeriod("x")).toBe("todo");
    expect(parsePeriod("mes")).toBe("mes");
    expect(percent(1, 0)).toBe(0);
    expect(percent(1, 3)).toBe(33);
  });
});
