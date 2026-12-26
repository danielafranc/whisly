// Bot hammering POST /rest/v1/items directly (the path that skips the Next.js app), while a guest keeps
// opening a normal shared list. Run `node load/seed.mjs` first. See load/README.md.
import http from "k6/http";
import { check } from "k6";
import { Counter } from "k6/metrics";

const session = JSON.parse(open("./.load-session.json"));
const RATE = Number(__ENV.RATE ?? 200);
const DURATION_S = Number(__ENV.DURATION_S ?? 30);
// Mirrors 0006: 20 per minute, window opens at the first insert.
const MAX_CREATED = 20 * Math.ceil(DURATION_S / 60);

const created = new Counter("wishes_created");
const rateLimited = new Counter("wishes_rate_limited");
const itemLimit = new Counter("wishes_item_limit");
const unexpected = new Counter("wishes_unexpected");

http.setResponseCallback(http.expectedStatuses(200, 201, 400));

export const options = {
  scenarios: {
    bot: {
      executor: "constant-arrival-rate",
      exec: "bot",
      rate: RATE,
      timeUnit: "1s",
      duration: `${DURATION_S}s`,
      preAllocatedVUs: 50,
      maxVUs: 300,
    },
    guest: {
      executor: "constant-arrival-rate",
      exec: "guest",
      rate: 5,
      timeUnit: "1s",
      duration: `${DURATION_S}s`,
      preAllocatedVUs: 5,
    },
  },
  thresholds: {
    wishes_created: [`count<=${MAX_CREATED}`],
    wishes_unexpected: ["count==0"],
    http_req_failed: ["rate<0.01"],
    "http_req_duration{scenario:guest}": ["p(95)<500"],
    "checks{scenario:guest}": ["rate==1"],
  },
};

const headers = (token) => ({
  apikey: session.anonKey,
  Authorization: `Bearer ${token ?? session.anonKey}`,
  "Content-Type": "application/json",
});

export function bot() {
  const res = http.post(
    `${session.supabaseUrl}/rest/v1/items`,
    JSON.stringify({ wishlist_id: session.wishlistId, title: `bot ${__VU}-${__ITER}` }),
    { headers: { ...headers(session.accessToken), Prefer: "return=minimal" }, tags: { name: "insert item" } },
  );
  if (res.status === 201) return created.add(1);
  const message = res.status === 400 ? (res.json("message") ?? "") : "";
  if (message.includes("rate_limited")) return rateLimited.add(1);
  if (message.includes("item_limit")) return itemLimit.add(1);
  unexpected.add(1);
  console.warn(`respuesta inesperada ${res.status}: ${res.body}`);
}

export function guest() {
  const res = http.post(
    `${session.supabaseUrl}/rest/v1/rpc/get_shared_wishlist`,
    JSON.stringify({ p_share_id: session.guestShareId }),
    { headers: headers(), tags: { name: "open shared list" } },
  );
  check(res, {
    "la lista abre": (r) => r.status === 200,
    "trae sus 12 deseos": (r) => r.json("items.#") === 12,
  });
}
