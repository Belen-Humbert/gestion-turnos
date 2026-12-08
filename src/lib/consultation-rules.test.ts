import { describe, expect, it } from "vitest";
import { nameKey, parseNames } from "./consultation-rules";

describe("consultation-rules", () => {
  it("normaliza sin tildes ni mayúsculas", () => {
    expect(nameKey("  Ansiedad  Social ")).toBe("ansiedad social");
    expect(nameKey("Duelo")).toBe(nameKey("DUELO"));
    expect(nameKey("Respiración")).toBe("respiracion");
  });
  it("separa por coma o salto de línea y quita repetidos", () => {
    const r = parseNames("respiración, Respiracion\nmindfulness;  ; a");
    expect(r.map((x) => x.name)).toEqual(["Respiración", "Mindfulness"]);
  });
  it("descarta nombres demasiado largos", () => {
    expect(parseNames("x".repeat(61))).toEqual([]);
  });
});
