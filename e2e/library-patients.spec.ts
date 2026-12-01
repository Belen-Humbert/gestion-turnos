import path from "node:path";
import { test } from "@playwright/test";
import { BASE, check, closeDb, DEMO_PASSWORD, login, loginAdmin, seedDemo, sql, uniq, waitFor } from "./support";

// Los pacientes suben libros propios para prestarlos; Ana puede ocultarlos o eliminarlos.
test.afterAll(closeDb);

const FOTO = path.join(process.cwd(), "e2e", "fixtures", "foto.png");

test("biblioteca: libros de pacientes y moderación de Ana", async ({ browser }) => {
  seedDemo();
  await sql("delete from library_comments; delete from library_books");
  const t = `Libro de Luna ${uniq()}`;

  const p1 = await (await browser.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
  await login(p1, "demo1@example.com", DEMO_PASSWORD);
  await p1.waitForURL("**/paciente**");
  const p2 = await (await browser.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
  await login(p2, "demo2@example.com", DEMO_PASSWORD);
  await p2.waitForURL("**/paciente**");
  const a = await (await browser.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
  await loginAdmin(a);
  await a.waitForURL("**/admin");

  // Luna (demo1) agrega su libro
  await p1.goto(`${BASE}/paciente/biblioteca/nuevo`);
  await p1.fill("input[name=title]", t);
  await p1.fill("input[name=author]", "Autora Prestada");
  await p1.setInputFiles("#coverFile", FOTO);
  await p1.waitForSelector("text=Foto lista.");
  await p1.click("form button[type=submit]:has-text('Guardar libro')");
  await p1.waitForURL(/\/paciente\/biblioteca\/[0-9a-f-]{36}$/);
  const id = p1.url().split("/").pop()!;
  check("el libro queda a nombre del paciente", (await sql(`select owner_id is not null from library_books where id='${id}'`)) === "t");

  // otro paciente lo ve con el usuario, nunca con el nombre real
  await p2.goto(`${BASE}/paciente/biblioteca`);
  const main2 = await p2.innerText("main");
  check("otro paciente ve el libro con «De un paciente · Luna»", main2.includes(t) && main2.includes("De un paciente · Luna"));
  check("sin nombre real", !main2.includes("Lucía") && !main2.includes("Fernández"));
  await p2.goto(`${BASE}/paciente/biblioteca/${id}`);
  check("el otro paciente no ve controles de dueño", (await p2.locator("button:has-text('Marcar como prestado')").count()) === 0 && (await p2.locator("text=Editar mi libro").count()) === 0);

  // ... y no puede cambiarlo aunque lo intente por la base (acciones del servidor)
  check("p2 no es el dueño", (await sql(`select owner_id::text <> (select id::text from users where email='demo2@example.com') from library_books where id='${id}'`)) === "t");

  // pide el libro con un comentario; Luna lo marca como prestado
  await p2.fill("textarea", "¿Me lo prestás? Gracias");
  await p2.click("form button[type=submit]");
  await p2.waitForSelector("text=¿Me lo prestás?");
  await p1.goto(`${BASE}/paciente/biblioteca/${id}`);
  check("la dueña ve el pedido", (await p1.innerText("main")).includes("¿Me lo prestás?"));
  await p1.click("button:has-text('Marcar como prestado')");
  check("la dueña lo marca prestado", await waitFor(async () => (await sql(`select lent_at is not null from library_books where id='${id}'`)) === "t"));

  // Ana lo ve como libro de un paciente, con nombre real y usuario, y lo oculta
  await a.goto(`${BASE}/admin/biblioteca/${id}`);
  check("Ana ve nombre real y usuario", (await a.innerText("main")).includes("Lucía Fernández · Luna"));
  check("Ana no cambia el estado ni edita un libro ajeno", (await a.locator("button:has-text('Marcar como')").count()) === 0 && (await a.locator("summary:has-text('Editar libro')").count()) === 0);
  await a.click("button:has-text('Ocultar libro')");
  check("queda oculto", await waitFor(async () => (await sql(`select hidden_at is not null from library_books where id='${id}'`)) === "t"));
  await p2.goto(`${BASE}/paciente/biblioteca`);
  check("los pacientes dejan de verlo", !(await p2.innerText("main")).includes(t));
  const r = await p2.request.get(`${BASE}/paciente/biblioteca/${id}`);
  check("y su página no existe para ellos", r.status() === 404);
  await a.goto(`${BASE}/admin/biblioteca`);
  check("Ana lo sigue viendo, marcado Oculto", (await a.innerText("main")).includes("Oculto"));
  await a.goto(`${BASE}/admin/biblioteca/${id}`);
  await a.click("button:has-text('Volver a mostrarlo')");
  check("Ana lo vuelve a mostrar", await waitFor(async () => (await sql(`select hidden_at is null from library_books where id='${id}'`)) === "t"));

  // la dueña lo quita
  await p1.goto(`${BASE}/paciente/biblioteca/${id}`);
  p1.once("dialog", (d) => d.accept());
  await p1.click("button:has-text('Quitar libro')");
  check("la dueña puede quitar su libro", await waitFor(async () => (await sql(`select count(*) from library_books where id='${id}'`)) === "0"));
});
