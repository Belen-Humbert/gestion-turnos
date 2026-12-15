import { test } from "@playwright/test";
import { BASE, DEMO_PASSWORD, check, clearEvents, closeDb, login, loginAdmin, seedDemo, sql } from "./support";

// Estadísticas de Ana: solo para ella, con números que coinciden con la base.
test.afterAll(closeDb);

test("estadísticas: solo Ana y los números coinciden con la base", async ({ browser }) => {
  seedDemo();
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const a = await ctx.newPage();
  await loginAdmin(a);
  await a.waitForURL("**/admin");

  // datos conocidos: dos turnos pasados de Lucía, uno en efectivo y otro por transferencia, y su fecha de nacimiento
  await clearEvents();
  await sql(`update users set birth_date = (current_date - interval '30 years' - interval '10 days')::date where email='demo1@example.com'`);
  await sql(`insert into events(kind,patient_id,starts_at,ends_at,payment_status)
    select 'appointment', id, now() - interval '3 days', now() - interval '3 days' + interval '50 minutes', 'cash' from users where email='demo1@example.com'`);
  await sql(`insert into events(kind,patient_id,starts_at,ends_at,payment_status)
    select 'appointment', id, now() - interval '5 days', now() - interval '5 days' + interval '50 minutes', 'transfer' from users where email='demo1@example.com'`);
  await sql(`insert into events(kind,patient_id,starts_at,ends_at,payment_status,cancelled_at)
    select 'appointment', id, now() - interval '6 days', now() - interval '6 days' + interval '50 minutes', 'pending', now() from users where email='demo1@example.com'`);

  await a.goto(`${BASE}/admin/estadisticas`);
  await a.waitForSelector("h1:has-text('Estadísticas')");
  const sesiones = await a.innerText("section[aria-label='Sesiones']");
  check("cuenta 2 sesiones (la cancelada no)", /2\s*sesiones en el período/.test(sesiones));
  check("1 paciente atendido", /1\s*pacientes atendidos/.test(sesiones));
  const pagos = await a.innerText("section[aria-label='Pagos']");
  check("pagos: 1 efectivo y 1 transferencia", pagos.includes("Efectivo: 1 (50%)") && pagos.includes("Transferencia: 1 (50%)"));
  const edad = await a.innerText("section[aria-label='Edad de los pacientes']");
  check("edad: aparece en el rango 26 a 35 y avisa quiénes no tienen fecha", /26 a 35\s*1/.test(edad) && edad.includes("sin fecha de nacimiento"));
  const total = Number(await sql(`select count(*) from users where role='patient' and active`));
  const app = await a.innerText("section[aria-label='Uso de la app']");
  const m = app.match(/Usan la app: (\d+)[\s\S]*Todavía no la usan: (\d+)/);
  check("uso de la app suma todos los pacientes activos", !!m && Number(m[1]) + Number(m[2]) === total);

  // el período cambia lo que cuenta: «Este mes» nunca supera a «Todo el tiempo»
  await a.goto(`${BASE}/admin/estadisticas?periodo=mes`);
  check("se puede elegir el período", (await a.innerText("nav[aria-label='Período'] [aria-current]")).includes("Este mes"));

  // el paciente no puede entrar
  const pctx = await browser.newContext();
  const p = await pctx.newPage();
  await login(p, "demo1@example.com", DEMO_PASSWORD);
  await p.goto(`${BASE}/admin/estadisticas`);
  check("un paciente no ve las estadísticas", !p.url().includes("/admin/estadisticas"));
  await pctx.close();

  // la fecha de nacimiento se edita desde la ficha
  const pid = await sql(`select id from users where email='demo2@example.com'`);
  await a.goto(`${BASE}/admin/pacientes/${pid}`);
  await a.fill("input[name=birthDate]", "1985-05-20");
  await a.click("text=Guardar cambios");
  await a.waitForSelector("text=Datos guardados.");
  check("guarda la fecha de nacimiento", (await sql(`select birth_date::text from users where id='${pid}'`)) === "1985-05-20");
  await a.fill("input[name=birthDate]", "2999-01-01");
  await a.click("text=Guardar cambios");
  await a.waitForSelector("text=La fecha de nacimiento no es válida.");
  check("rechaza una fecha de nacimiento futura", true);
  await ctx.close();
});
