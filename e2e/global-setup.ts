import { sweepStaleTestUsers } from "./support/admin";
import { e2eConfig } from "./support/env";

/** Antes de correr: valida la configuración y borra cuentas de prueba huérfanas. */
export default async function globalSetup() {
  e2eConfig();
  const removed = await sweepStaleTestUsers();
  if (removed) console.log(`Se borraron ${removed} cuentas de prueba de corridas anteriores.`);
}
