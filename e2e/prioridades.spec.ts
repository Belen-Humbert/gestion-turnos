import { test } from "@playwright/test";
import { BASE, check, closeDb, loginAdmin, seedDemo, sql } from "./support";

test.afterAll(closeDb);

test("panel «Para revisar hoy» y marca de pacientes nuevos", async ({ browser }) => {
  seedDemo();
  await sql("delete from change_requests");
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const a = await ctx.newPage();
  await loginAdmin(a);
  await a.waitForURL("**/admin");
  check("sin pendientes dice «Todo al día»", (await a.innerText("details summary")).includes("Todo al día"));

  // un paciente reciente (demo1) y uno antiguo (demo2) piden cambio de turno
  await sql("update users set created_at = now() - interval '90 days' where email='demo2@example.com'");
  await sql(`insert into change_requests(event_id, patient_id, message)
    select e.id, e.patient_id, 'Necesito otro horario' from events e join users u on u.id=e.patient_id where u.email in ('demo1@example.com','demo2@example.com') and e.kind='appointment' and e.cancelled_at is null`);
  await a.goto(`${BASE}/admin`);
  const t = await a.innerText("details");
  check("fila 1: pacientes nuevos", /1\s*Pacientes nuevos/.test(t.replace(/\n/g, " ")) || t.includes("Pacientes nuevos"));
  check("fila 2: reagendar", t.includes("Cambios de turno por reagendar"));
  const order = t.indexOf("Pacientes nuevos") < t.indexOf("reagendar");
  check("respetan el orden de prioridad", order);

  await a.goto(`${BASE}/admin/pacientes`);
  const li = a.locator("li", { hasText: "Lucía Fernández" });
  check("el paciente reciente lleva «Nuevo/a»", (await li.innerText()).includes("Nuevo/a"));
  check("el antiguo no", !(await a.locator("li", { hasText: "Martín Giménez" }).innerText()).includes("Nuevo/a"));
  await sql("delete from change_requests");
});
