# Tests end-to-end (Playwright)

Prueban la app de verdad, en un teléfono emulado (Chromium, Pixel 7), contra la app que corre en `npm run dev` y el Supabase de `.env.local`.

| Archivo | Qué prueba |
|---|---|
| `journey.spec.ts` | El recorrido completo: Sofi (cuenta nueva) entra con el código del mail, elige su @usuario, agrega un producto pegando el link y subiendo una foto, lo comparte, crea la imagen para la historia de Instagram (se revisa que sea 1080×1920 y que tenga la foto), una invitada sin cuenta y Lucas (otra cuenta) abren su link y ven el producto. También revisa la vista previa del link (WhatsApp, mensajes). |
| `auth.spec.ts` | Pantallas privadas → login con `?next=`, código correcto/incorrecto, link mágico válido/inválido, cerrar sesión |
| `card.spec.ts` | El diseño de la tarjeta en "Mis deseos" y en la lista compartida: foto a tarjeta completa (4:5), panel de vidrio con tienda, nombre y precio, sin botones, y "Sin foto" cuando no hay imagen. Guarda capturas de ambas pantallas |
| `wishes.spec.ts` | Editar y borrar un deseo |
| `reservations.spec.ts` | Reservas: otros invitados ven "Reservado", **la dueña no ve nada**, la reserva queda en la cuenta de quien regala, deshacer; reserva sin cuenta |
| `share.spec.ts` | "Historia" descarga la imagen si el navegador no comparte archivos; 404 de una lista que no existe |
| `scroll-edge.spec.ts` | Bordes al hacer scroll: en Mis deseos y en la lista compartida, un nombre que pasa bajo el borde de arriba o de abajo se ve más suave que en el medio de la pantalla; la primera y la última fila de la página son color perla, así el rebote no muestra una línea. No mide la fuerza del blur (ver CLAUDE.md). |

## Puesta en marcha (una vez)

1. `npm install` y `npx playwright install chromium`.
2. Supabase → **Project Settings → API Keys → Secret keys**: crear o copiar una y guardarla en `.env.e2e.local` (no se sube a git):
   ```bash
   SUPABASE_SECRET_KEY=sb_secret_...
   ```
   Sirve también la `service_role` vieja (`SUPABASE_SERVICE_ROLE_KEY=...`). La usan **solo los tests** (para crear cuentas de prueba y pedir códigos de ingreso); la app nunca la carga.
3. `.env.local` como siempre (URL + publishable key).

## Correr

```bash
npm run test:e2e                              # todo (arranca npm run dev si no está corriendo)
npx playwright test e2e/journey.spec.ts       # solo el recorrido principal
npx playwright test --headed                  # mirando el navegador
npm run test:e2e:report                       # reporte HTML con pasos, capturas y trazas
node e2e/summarize.mjs                        # resumen corto de la última corrida
```

Las imágenes generadas quedan en `test-results/e2e/<test>/` (`instagram-story.png`, `link-preview.png`) aunque el test pase.

## CI: nada llega a producción sin pasar los tests

`.github/workflows/ci.yml` corre en cada PR y en cada push a `main`, con dos checks:

- **Checks**: lint, typecheck, `npm test` y `npm run test:db` (no necesita secretos).
- **E2E**: build de producción en la máquina de GitHub (`next build` + `next start`) y esta suite contra ella.

Dos candados, para que no dependa de acordarse:

- **GitHub** no deja mergear un PR a `main` si alguno está en rojo.
- **Vercel** construye el deploy de producción igual, pero no lo pone en tu dominio hasta que los dos checks del commit de `main` estén en verde. Si fallan, sigue online la versión anterior.

GitHub Actions es gratis en repos públicos. En repos privados del plan Free no hay rulesets: ahí el candado es solo el de Vercel.

### Configuración (una vez)

1. **Secretos en GitHub** (repo → Settings → Secrets and variables → Actions → New repository secret). Los mismos valores que `.env.local` y `.env.e2e.local`:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
   - `SUPABASE_SECRET_KEY`
2. **Abrir un PR** y esperar que **Checks** y **E2E** terminen en verde: GitHub y Vercel solo dejan elegir checks que ya corrieron alguna vez.
3. **Ruleset en GitHub** (repo → Settings → Rules → Rulesets → New branch ruleset): apuntar a la rama por defecto, activar *Require a pull request before merging* y *Require status checks to pass*, y agregar `Checks` y `E2E`.
4. **Deployment Checks en Vercel** (Project → Settings → Deployment Checks, [docs](https://vercel.com/docs/deployment-checks)): agregar `Checks` y `E2E`.

### Un solo proyecto de Supabase (por ahora)

CI usa el mismo proyecto que la app: una sola base, las migraciones se aplican una vez. Mientras no haya usuarios reales es lo más simple. Lo que implica:

- Cada corrida crea y borra unas 10 cuentas `wishly-e2e+…@example.com` en ese proyecto. La limpieza solo toca ese prefijo.
- GitHub guarda la clave secreta del proyecto de verdad: esa clave puede leer y borrar todo. Nunca uses `pull_request_target` en el workflow (le daría los secretos a cualquier fork).

**Cuando haya usuarios reales**, conviene pasar a un proyecto solo para tests:
1. Crear otro proyecto (el plan gratis permite dos) y correr ahí todas las migraciones de `supabase/migrations/`.
2. Cambiar los valores de los tres secretos de GitHub por los del proyecto nuevo. El código no cambia.
3. Desde ese momento, cada migración nueva se aplica en los dos proyectos. Si te olvidás, falla E2E: mejor eso que enterarte en producción.

### Cuando algo falla

- En la corrida (pestaña Actions) el **Summary** muestra qué test falló y en qué paso.
- El artifact **`e2e-report`** trae el reporte HTML, las capturas y las imágenes generadas (historia de Instagram, vista previa del link). Se descomprime y se abre `playwright-report/index.html`, o se le pasa la carpeta `test-results/` al agente.
- Los PRs desde forks no reciben secretos: su E2E se saltea, y corre igual en el push a `main` antes de publicar.
- Para probar el modo CI en tu máquina: `npm run build` y después `CI=1 npm run test:e2e` (usa `next start` en vez de `next dev`).

## El agente

`.claude/agents/e2e-tester.md` es un subagente de Claude Code que corre todo esto, mira las imágenes y las capturas de los fallos, y devuelve un diagnóstico con el archivo y la línea probables. En Claude Code alcanza con pedir *"usá el agente e2e-tester"*.

## Cómo funciona (y qué no está cubierto)

- **Ingreso sin bandeja de entrada.** El test escribe el mail y el código en las pantallas reales. Lo único que se intercepta es el pedido "mandame el código" (`/auth/v1/otp`), así no sale ningún mail (el SMTP de Supabase tiene un límite muy bajo y los rebotes perjudican al proyecto). El código lo genera Supabase con `auth.admin.generateLink` y se verifica igual que uno del mail. No queda cubierto que el mail llegue ni el template.
- **Hoja de compartir e Instagram.** `navigator.share`, `navigator.canShare` y el portapapeles se reemplazan por versiones que anotan lo que reciben (`support/device.ts`). Se verifica exactamente lo que se le pasaría a Instagram: el PNG y el link copiado para el sticker "Enlace". No se abre Instagram.
- **Lectura del link.** `/api/metadata` responde con datos fijos dentro del navegador, para no depender de Zara/Amazon ni de su anti-bot. El scraper real se prueba con HTML guardado en `src/lib/scraper/__tests__/`.
- **Datos.** Cada test crea sus cuentas (`wishly-e2e+…@example.com`) por API y las borra al terminar, con sus fotos de Storage. Si una corrida se corta, la siguiente borra las que tengan más de una hora. Si Supabase rechaza `example.com`, usá otro dominio con `E2E_EMAIL_DOMAIN` (nunca se le manda nada).
- **Supabase local** (`supabase start`) también funciona, pero `safeFetch` bloquea IPs privadas a propósito: las imágenes generadas no pueden traer fotos de ese Storage y ese chequeo se saltea.
- `E2E_BASE_URL` apunta a otro servidor (por ejemplo un preview de Vercel). Ojo: las cuentas se crean en el Supabase de `.env.local`, que tiene que ser el mismo que usa ese servidor.
