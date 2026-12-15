import { test } from "@playwright/test";
import { BASE, check, closeDb, loginAdmin, seedDemo, sql, uniq, uniqPhone } from "./support";

// Motivo de consulta, herramientas terapéuticas y alta por motivo.
test.afterAll(closeDb);

test("motivos, herramientas y alta por motivo", async ({ browser }) => {
  seedDemo();
  const u = uniq();
  const name = `Clara Consulta ${u}`;
  const motivo = `Duelo${u}`;
  const otro = `Insomnio${u}`;
  const herr = `Respiración${u}`;
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const a = await ctx.newPage();
  await loginAdmin(a);
  await a.waitForURL("**/admin");
  await a.goto(`${BASE}/admin/pacientes/nuevo`);
  await a.fill("#name", name);
  await a.fill("#phone", uniqPhone());
  await a.click("button[type=submit]");
  await a.waitForSelector("text=Paciente creado");
  await a.click("text=Ver perfil");
  await a.waitForURL(/\/admin\/pacientes\/[0-9a-f-]{36}$/);
  const pid = a.url().split("/").pop();

  // motivo de consulta
  await a.fill("input[name=newReasons]", motivo);
  await a.click("section[aria-label='Motivo de consulta'] button:has-text('Agregar')");
  await a.waitForSelector("text=Motivo guardado.");
  check(
    "se guarda el motivo del paciente",
    (await sql(`select count(*) from patient_reasons pr join consultation_reasons r on r.id=pr.reason_id where pr.patient_id='${pid}' and r.name='${motivo}'`)) === "1",
  );

  // un turno ya realizado (hace 3 y 10 días) para ligar el registro
  await sql(`delete from events where patient_id in (select id from users where name like 'Clara Consulta%')`);
  for (const d of [3, 10]) {
    await sql(
      `insert into events(kind,patient_id,starts_at,ends_at) values ('appointment','${pid}', now() - interval '${d} days', now() - interval '${d} days' + interval '50 minutes')`,
    );
  }
  await a.reload();
  check("avisa las consultas sin registrar", (await a.content()).includes("Hay 2 consultas sin registrar."));

  // el menú «De tu lista» muestra el motivo ya agregado, deshabilitado
  await a.click("section[aria-label='Motivo de consulta'] button[aria-haspopup=listbox]");
  check(
    "el motivo agregado figura «ya agregado» en el menú",
    (await a.innerText("section[aria-label='Motivo de consulta'] [role=listbox]")).includes("ya agregado"),
  );

  // registro de consulta: motivo + herramienta nueva + nota
  await a.reload();
  await a.click("section[aria-label='Notas privadas'] button[aria-label^='Motivo de esta consulta']");
  await a.click(`[role=option]:has-text('${motivo}')`);
  await a.fill("input[name=newTools]", herr);
  await a.fill("#body", "Trabajamos la respiración.");
  await a.click("button:has-text('Guardar nota')");
  await a.waitForSelector("text=Nota guardada.");
  await a.reload();
  const txt = await a.innerText("section[aria-label='Notas privadas']");
  check(
    "el registro quedó ligado al turno más reciente",
    (await sql(`select e.starts_at > now() - interval '4 days' from patient_notes n join events e on e.id=n.event_id where n.patient_id='${pid}' and n.body like 'Trabajamos%'`)) === "t",
  );
  check("la nota muestra la fecha de la consulta", txt.includes("Consulta del"));
  check("la nota muestra motivo y herramienta", txt.includes(`Motivo: ${motivo}`) && txt.includes(herr));
  const resumen = await a.innerText("section[aria-label='Herramientas utilizadas']");
  check("resumen de herramientas con conteo", resumen.includes(herr) && resumen.includes("1"));

  // un registro solo con herramienta (sin texto) también vale; la misma herramienta no se duplica
  await a.fill("input[name=newTools]", herr.toLowerCase());
  await a.click("button:has-text('Guardar nota')");
  await a.waitForSelector("text=Nota guardada.");
  check(
    "la herramienta no se duplica por mayúsculas",
    (await sql(`select count(*) from therapeutic_tools where name_key like '${herr.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")}'`)) === "1",
  );
  await a.reload();
  check(
    "resumen cuenta 2 usos",
    (await a.innerText("section[aria-label='Herramientas utilizadas']")).includes("2"),
  );

  // alta por motivo + historial; la nota sigue ahí
  a.once("dialog", (d) => d.accept());
  await a.click("button:has-text('Dar de alta')");
  await a.waitForSelector("text=Paciente dado de alta");
  await a.reload();
  check("historial de altas con motivo", (await a.innerText("section[aria-label='Alta']")).includes(`motivo: ${motivo}`));

  // vuelve por otro motivo
  await a.fill("section[aria-label='Alta'] input[name=newReasons]", otro);
  await a.click("button:has-text('Reabrir tratamiento')");
  await a.waitForSelector("text=Tratamiento reabierto");
  await a.reload();
  check(
    "reabre y suma el motivo nuevo",
    (await sql(`select count(*) from patient_reasons pr join consultation_reasons r on r.id=pr.reason_id where pr.patient_id='${pid}'`)) === "2",
  );
  check("conserva el historial de notas", (await a.content()).includes("Trabajamos la respiración."));
  check(
    "el alta anterior figura reabierta",
    (await a.innerText("section[aria-label='Alta']")).includes("reabierto el"),
  );
  await ctx.close();
});
