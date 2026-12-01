import { describe, expect, it } from "vitest";
import { isRecent } from "./priorities-rules";

describe("pacientes recientes", () => {
  const now = new Date("2026-12-01T12:00:00Z");
  it("son los de los últimos 30 días", () => {
    expect(isRecent(new Date("2026-11-20T12:00:00Z"), now)).toBe(true);
    expect(isRecent(new Date("2026-10-01T12:00:00Z"), now)).toBe(false);
  });
});
