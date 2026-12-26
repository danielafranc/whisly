# Prueba de carga: un bot agregando deseos

Simula un bot con cuenta que hace `POST /rest/v1/items` directo a Supabase (el camino que se saltea la app y cualquier límite de Next) mientras una invitada abre una lista normal. Comprueba que los límites de `0006_item_limits.sql` frenan al bot y que el resto de la gente no lo nota.

**Solo contra Supabase local** (`npx supabase start`). `seed.mjs` se niega a correr contra otra URL: el proyecto de `.env.local` es el real y lo usa CI.

## Una vez

1. Instalá k6: `winget install k6 --source winget` (o https://grafana.com/docs/k6/latest/set-up/install-k6/).
2. Docker Desktop abierto. Si todavía no existe `supabase/config.toml`: `npx supabase init`.
3. `npx supabase start` y después `npx supabase db reset` (corre todas las migraciones de `supabase/migrations`).

## Correr

```bash
npx supabase status -o env        # de acá salen las tres claves de abajo
export LOAD_SUPABASE_URL=http://127.0.0.1:54321
export LOAD_ANON_KEY=...          # ANON_KEY (o PUBLISHABLE_KEY)
export LOAD_SECRET_KEY=...        # SERVICE_ROLE_KEY (o SECRET_KEY)

npm run load:seed                 # crea la cuenta bot + una lista normal → load/.load-session.json
npm run load:wishes               # 200 pedidos/s durante 30 s
k6 run -e RATE=1000 -e DURATION_S=90 load/add-wish.k6.js   # más fuerte y más largo
npm run load:cleanup              # borra las cuentas wishly-load+
```

En PowerShell: `$env:LOAD_SUPABASE_URL = "http://127.0.0.1:54321"`, etc.

## Cómo leer el resultado

| Métrica | Esperado con 0006 | Sin 0006 |
|---|---|---|
| `wishes_created` | ≤ 20 por minuto de prueba (el umbral falla si entra uno más) | miles |
| `wishes_rate_limited` | el resto de los pedidos | 0 |
| `wishes_unexpected` | 0 (cualquier otra respuesta se loguea) | 0 |
| `http_req_duration{scenario:guest}` p(95) | < 500 ms: la invitada no nota el ataque | lo mismo al principio, peor a medida que la lista del bot crece |
| `http_req_failed` | < 1% (los 400 del límite cuentan como esperados) | — |

k6 termina con código ≠ 0 si algún umbral falla.

Para ver la diferencia: `npx supabase migration down` (o un `db reset` sin 0006), `npm run load:seed` de nuevo y repetir.

## Qué no cubre

- **La Server Action `addWish`:** el trigger está en la base, así que la frena igual (lo prueban `npm run test:db` y el test de `wish-errors`). Cargarla con k6 obliga a copiar el id `Next-Action` de cada build.
- **`/api/metadata`:** cada pedido baja una página de una tienda real. No lo cargues sin un límite propio, o terminás bloqueado por Amazon o Mercado Libre.
- **Varias cuentas a la vez:** el límite es por cuenta. Frenar bots que crean cuentas en serie depende del CAPTCHA en el registro (Supabase Auth → Turnstile).
- **Inserts simultáneos a la misma lista llena:** PGlite tiene una sola conexión. El `for update` del trigger los pone en fila; esta prueba de carga es la que lo ejercita de verdad.
