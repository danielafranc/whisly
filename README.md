# Wishly (nombre provisorio)

Wishlists de cualquier tienda, compartibles con un link. Cada persona entra, elige su nombre y su `@usuario` (su ID), pega links de Amazon, Mercado Libre o donde sea, y comparte la lista por Instagram, WhatsApp o link directo. Quien regala reserva el producto y la dueña no ve qué le reservaron.

**Stack:** Next.js 16 (App Router, Cache Components) · Supabase (Postgres, Auth, RLS) · Tailwind CSS 4 · TypeScript · Zod.

---

## Qué tomamos de apps similares

| App | Qué hace bien | Cómo está acá |
|---|---|---|
| **Giftful** | Wishlist universal (cualquier tienda), pegar un link y que se autocompleten los datos, reservas privadas sin cuenta | `/api/metadata` lee JSON-LD / Open Graph; quien regala reserva sin crear cuenta |
| **Elfster** | "Marcar como comprado" visible para otros invitados pero **oculto para la dueña**; cantidades | La RPC `get_shared_wishlist` devuelve `reserved_quantity = null` a la dueña; campo `quantity` |
| **Throne** | Link de perfil para la bio, pensado para Instagram/TikTok | `/u/usuario` muestra tu lista; imagen 1080×1920 para historias |
| **Listful / Amazon Lists** | Notas por producto (talle, color) | "Detalles" en cada deseo (`notes`). Las columnas de ocasión, fecha y prioridad siguen en la base pero la app no las muestra |

## Diseño: "Pearl glass"

Estilo iOS, limpio y con poco rosa:

- **Base:** fondo perla con brillos suaves lila y rosado, tarjetas blancas, vidrio esmerilado en la navegación y en las tarjetas de resumen, títulos grandes, SF Pro en dispositivos Apple (Inter en el resto).
- **Acento:** el rosa aparece solo como "orbe" con degradé (dentro de los botones, la pestaña activa, el borde del avatar). Los botones principales son cápsulas oscuras.
- **Navegación:** tab bar oscura en cápsula (Mis deseos / Perfil) más una "isla" con el +. Agregar, editar y reservar se hacen en sheets flotantes (se cierran deslizando, con la X, con Escape o tocando afuera).
- **Sin textos secundarios:** cada pantalla muestra títulos y acciones, nada más.
- **Marca:** moño de línea como logo, serif suave (Fraunces) solo en momentos de marca, y una caja de regalo ilustrada en el login.
- **Se instala como app:** manifest + ícono; en iPhone, Compartir → "Agregar a inicio" abre sin barra del navegador.
- Todos los tokens están en `src/app/globals.css` (`@theme`).

## Funcionalidades del MVP

- **Login sin contraseña**: código de 6 dígitos por mail (o link mágico). El código es más cómodo cuando se abre desde el navegador interno de Instagram.
- **Onboarding**: nombre + `@usuario` único, con sugerencia automática y chequeo de disponibilidad en vivo.
- **Una sola lista por persona** ("Mis deseos"): se crea sola al terminar el onboarding y se comparte con `/u/usuario`. La base sigue admitiendo varias listas; la app usa siempre la principal.
- **Agregar deseos pegando el link**: trae nombre, foto, precio, moneda y tienda, y deja sumar "Detalles" (talle, color). Si la tienda bloquea (Amazon suele hacerlo) saca el nombre de la URL y deja completar a mano. También se puede agregar sin link.
- **Compartir**: hoja nativa del celular (WhatsApp, Instagram, etc.) o copiar el link, **imagen para historias de Instagram** (al tocar "Historia" el link se copia, aparece la vista previa y se comparte a Instagram desde la hoja del celular o se descarga en la compu; la imagen deja lugar para el sticker "Enlace"), y **vista previa linda** (imagen Open Graph) cuando se pega el link en WhatsApp/iMessage.
- **Perfil**: muestra tu link, permite editar el nombre y cerrar sesión.
- **Reservas sorpresa**: "Lo regalo yo" pide solo el nombre. Se puede deshacer desde el mismo navegador (token en `localStorage`) o desde la cuenta si quien regala está logueada.

## Puesta en marcha

1. Crear un proyecto en [supabase.com](https://supabase.com).
2. **SQL Editor** → pegar y correr, en orden, `supabase/migrations/0001_init.sql`, `0002_my_reservations.sql`, `0003_wish_photos.sql` (crea el bucket de Storage `wish-photos` para las fotos que suben las personas), `0004_restrict_my_reservations.sql` y `0005_default_list_public.sql`.
   (O con la CLI: `supabase link` + `supabase db push`.)
3. **Authentication → Providers → Email**: habilitado.
4. **Authentication → Email Templates → Magic Link**: agregar el código al mail, por ejemplo:
   ```html
   <h2>Tu código para entrar</h2>
   <p style="font-size:28px;letter-spacing:6px"><strong>{{ .Token }}</strong></p>
   <p>O tocá este link: <a href="{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email&next=/dashboard">Entrar</a></p>
   ```
5. **Authentication → URL Configuration**: `Site URL` = tu dominio; agregar `http://localhost:3000/**` a Redirect URLs.
6. Variables de entorno:
   ```bash
   cp .env.example .env.local   # y completar
   npm install
   npm run dev
   ```
7. Deploy: Vercel funciona sin configuración extra (cargar las mismas 3 variables). En producción conviene configurar SMTP propio en Supabase: el mail que trae por defecto tiene un límite muy bajo de envíos por hora.

## Scripts

| Comando | Qué hace |
|---|---|
| `npm run dev` | Desarrollo |
| `npm run build` | Build de producción |
| `npm test` | Tests del scraper, de la protección anti-SSRF y de la lógica pura de cada feature (Vitest) |
| `npm run test:db` | Corre la migración en un Postgres real embebido (PGlite) y prueba las reglas de RLS, reservas y Storage |
| `npm run test:e2e` | Recorridos completos en un teléfono emulado (Playwright): ingreso, agregar, compartir/historia, lista compartida, reservas. Necesita `.env.e2e.local`, ver [e2e/README.md](e2e/README.md) |
| `npm run lint` / `npm run typecheck` | ESLint / TypeScript |

## Estructura

```
supabase/migrations/0001_init.sql   Tablas, RLS y funciones (RPC)
supabase/migrations/0003_wish_photos.sql  Bucket público wish-photos + políticas (cada una escribe en su carpeta)
supabase/tests/rls.test.mjs         Tests de seguridad de la base
e2e/                                Tests end-to-end (Playwright) + .claude/agents/e2e-tester.md, el agente que los corre
src/proxy.ts                        Refresca la sesión y protege /dashboard y /onboarding
src/lib/scraper/                    Lectura del producto: ranking de fotos, JSON-LD tolerante, detección de bloqueos
src/lib/safe-fetch.ts               fetch con bloqueo de IPs privadas, redirects validados, timeout
src/lib/og.tsx                      Imágenes de vista previa e historias (next/og)
src/app/                            Solo rutas: páginas finitas que arman componentes de las features
  login, onboarding                 Entrada y elección de @usuario
  dashboard                         Mis deseos y Perfil (con la tab bar)
  l/[shareId], u/[username]         Lista compartida (+ opengraph-image y /story)
src/components/                     Piezas genéricas: ui/ (pills, sheet, campos, íconos), brand/, navigation/, layout/
src/features/<dominio>/             wishes, shared-list, sharing, profile, auth, onboarding, landing
                                    cada uno con actions.ts, schema.ts, data/, lib/ (con tests), hooks/, components/
```

## Modelo de datos

- `profiles` (1 a 1 con `auth.users`): `username` único, `display_name`, `bio`.
- `wishlists`: `owner_id`, `share_id` (12 caracteres aleatorios, va en el link), `visibility`.
- `items`: `url`, `title`, `image_url`, `price`, `currency`, `store`, `notes`, `priority`, `quantity`.
- `reservations`: **sin lectura directa para nadie salvo quien reservó con cuenta**. Se crean y se cancelan solo vía `reserve_item` / `cancel_reservation` (con `SELECT … FOR UPDATE` para que dos personas no reserven lo mismo a la vez).

## Limitaciones conocidas y próximos pasos

- La dueña podría ver las reservas abriendo su lista en una ventana de incógnito. Elfster y Giftful tienen el mismo límite; se podría agregar una opción "no mostrar reservas a nadie".
- Reservar no tiene límite de frecuencia (rate limit). Antes de abrirlo al público: Cloudflare Turnstile o un límite por IP en una Edge Function.
- El scraper corre dentro de la app. Con tráfico real, moverlo a un servicio aislado (además de la validación anti-SSRF actual, que no cubre DNS rebinding).
- Amazon y algunas tiendas grandes bloquean la lectura automática; para cobertura real hay que usar sus APIs (Amazon Product Advertising API, API de Mercado Libre) o una extensión de navegador / "Compartir a Wishly" desde el celular (PWA con Web Share Target).
- Ideas siguientes: avatar con Supabase Storage, reordenar con drag & drop, marcar "ya lo recibí", seguir listas de amigos, recordatorio antes de la fecha del evento, alertas de baja de precio, links de afiliado como modelo de negocio.
