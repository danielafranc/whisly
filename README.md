# Wishly (nombre provisorio)

Wishlists de cualquier tienda, compartibles con un link. Cada persona entra, elige su nombre y su `@usuario` (su ID), pega links de Amazon, Mercado Libre o donde sea, y comparte la lista por Instagram, WhatsApp o link directo. Quien regala reserva el producto y la dueña no ve qué le reservaron.

**Stack:** Next.js 16 (App Router, Cache Components) · Supabase (Postgres, Auth, RLS) · Tailwind CSS 4 · TypeScript · Zod.

---

## Qué tomamos de apps similares

| App | Qué hace bien | Cómo está acá |
|---|---|---|
| **Giftful** | Wishlist universal (cualquier tienda), pegar un link y que se autocompleten los datos, reservas privadas sin cuenta | `/api/metadata` lee JSON-LD / Open Graph; quien regala reserva sin crear cuenta |
| **Elfster** | "Marcar como comprado" visible para otros invitados pero **oculto para la dueña**; cantidades | La RPC `get_shared_wishlist` devuelve `reserved_quantity = null` a la dueña; campo `quantity` |
| **Throne** | Link de perfil para la bio, colecciones por tema, pensado para Instagram/TikTok | `/u/usuario` lista las listas públicas; imagen 1080×1920 para historias |
| **Listful / Amazon Lists** | Varias listas por ocasión, notas (talle, color), prioridad | `occasion`, `event_date`, `notes`, `priority` (1-3) |

## Diseño: "Coquette glass"

Estructura de iOS 26 con una estética femenina:

- **De iOS:** títulos grandes que se achican al scrollear, botones de vidrio flotantes, tab bar en cápsula flotante con una "isla" circular para la acción principal (+), sheets que suben desde abajo (se cierran deslizando, con la X o tocando afuera), listas agrupadas tipo Ajustes, controles segmentados, SF Pro en dispositivos Apple. El vidrio (blur) se usa solo en la navegación, nunca en el contenido, como pide Apple.
- **Femenino:** fondo blush con brillo rosa y lila, rosa como único acento fuerte (contraste AA con texto blanco), lila y manteca de apoyo, esquinas de 22px, botones en cápsula con rebote al tocar, serif suave (Fraunces con eje SOFT, en itálica) solo para momentos de marca, y un moño como logo.
- **Se instala como app:** manifest + ícono; en iPhone, Compartir → "Agregar a inicio" abre sin barra del navegador.
- Todos los tokens están en `src/app/globals.css` (`@theme`).

## Funcionalidades del MVP

- **Login sin contraseña**: código de 6 dígitos por mail (o link mágico). El código es más cómodo cuando se abre desde el navegador interno de Instagram.
- **Onboarding**: nombre + `@usuario` único, con sugerencia automática y chequeo de disponibilidad en vivo.
- **Listas**: varias por persona, con ocasión, fecha, mensaje para invitados y visibilidad:
  - `unlisted` (default): solo con el link
  - `public`: además aparece en `/u/usuario`
  - `private`: solo la dueña
- **Agregar productos pegando el link**: trae nombre, foto, precio, moneda y tienda. Si la tienda bloquea (Amazon suele hacerlo) saca el nombre de la URL y deja completar a mano. También se puede agregar sin link.
- **Compartir**: copiar link, hoja nativa del celular, WhatsApp, **imagen para historias de Instagram** (se descarga o se comparte directo y el link queda copiado para el sticker "Enlace"), link de perfil para la bio, y **vista previa linda** (imagen Open Graph) cuando se pega el link en WhatsApp/iMessage.
- **Pestañas Regalos y Perfil**: Regalos muestra lo que reservaste para otras personas (si reservaste logueada); Perfil permite editar nombre y bio y copiar el link para la bio.
- **Reservas sorpresa**: "Lo regalo yo" pide solo el nombre. Se puede deshacer desde el mismo navegador (token en `localStorage`) o desde la cuenta si quien regala está logueada.

## Puesta en marcha

1. Crear un proyecto en [supabase.com](https://supabase.com).
2. **SQL Editor** → pegar y correr, en orden, `supabase/migrations/0001_init.sql` y `0002_my_reservations.sql`.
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
| `npm test` | Tests del scraper y de la protección anti-SSRF (Vitest) |
| `npm run test:db` | Corre la migración en un Postgres real embebido (PGlite) y prueba 26 reglas de RLS/reservas |
| `npm run lint` / `npm run typecheck` | ESLint / TypeScript |

## Estructura

```
supabase/migrations/0001_init.sql   Tablas, RLS y funciones (RPC)
supabase/tests/rls.test.mjs         Tests de seguridad de la base
src/proxy.ts                        Refresca la sesión y protege /dashboard y /onboarding
src/lib/scrape.ts                   Lectura de datos del producto (JSON-LD > OG > <title>)
src/lib/safe-fetch.ts               fetch con bloqueo de IPs privadas, redirects validados, timeout
src/lib/og.tsx                      Imágenes de vista previa e historias (next/og)
src/app/actions.ts                  Server Actions (perfil, listas, productos)
src/app/login, onboarding           Entrada y elección de @usuario
src/app/dashboard                   Mis listas y editor de lista
src/app/l/[shareId]                 Lista compartida (+ opengraph-image y /story)
src/app/u/[username]                Perfil público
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
