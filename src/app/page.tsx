import Link from "next/link";
import { CameraIcon, GiftIcon, Heart, LinkIcon } from "@/components/icons";
import { Bow } from "@/components/logo";
import { PublicHeader } from "@/components/public-header";

const FEATURES = [
  {
    icon: LinkIcon,
    title: "Pegá cualquier link",
    body: "Amazon, Mercado Libre, Zara, SHEIN o la tienda de Instagram que amás. Traemos foto, nombre y precio solos.",
    tone: "bg-rose-soft text-rose",
  },
  {
    icon: CameraIcon,
    title: "Compartila en tu historia",
    body: "Creamos una imagen linda para Instagram, el link para tu bio y el mensaje para WhatsApp.",
    tone: "bg-lilac-soft text-[#7a5cd6]",
  },
  {
    icon: GiftIcon,
    title: "Cero regalos repetidos",
    body: "Tus amigas reservan lo que van a regalarte. Vos no ves qué eligieron: la sorpresa sigue intacta.",
    tone: "bg-butter text-[#a07800]",
  },
];

/* Productos de muestra para el mockup del iPhone (placeholders pastel). */
const DEMO = [
  { title: "Perfume floral 50 ml", store: "Sephora", price: "$ 89.900", bg: "from-[#ffd6e6] to-[#fff0f5]", heart: true },
  { title: "Kindle Paperwhite", store: "Amazon", price: "US$ 159", bg: "from-[#e9e0ff] to-[#f7f2ff]", reserved: true },
  { title: "Cartera de cuero", store: "Zara", price: "$ 79.990", bg: "from-[#fff0c2] to-[#fffaf0]" },
  { title: "Set de tazas", store: "Mercado Libre", price: "$ 32.000", bg: "from-[#d8f3e6] to-[#f2fbf6]" },
];

function PhoneMockup() {
  return (
    <div className="relative mx-auto w-[290px]">
      <div className="absolute -inset-10 rounded-full bg-gradient-to-tr from-[#ffc2d9] via-[#ffe3ee] to-[#e3d7ff] opacity-80 blur-3xl" aria-hidden />
      <div className="relative rounded-[52px] bg-[#1d1418] p-[10px] shadow-[0_40px_80px_-30px_rgb(122_40_78/0.6)]">
        <div className="relative h-[590px] overflow-hidden rounded-[42px] bg-blush">
          <div className="absolute top-2.5 left-1/2 z-10 h-[30px] w-[96px] -translate-x-1/2 rounded-full bg-[#1d1418]" />
          <div className="px-4 pt-14 text-center">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-tr from-[#ff8fb8] via-rose to-lilac p-[2.5px]">
              <span className="flex h-full w-full items-center justify-center rounded-full border-[2.5px] border-blush bg-rose-soft text-[17px] font-semibold text-rose-deep">
                SM
              </span>
            </span>
            <p className="mt-1.5 text-[11px] text-ink-2">@sofi.m</p>
            <p className="serif-soft mt-1 text-[26px] leading-none font-semibold">Mi cumple 30</p>
            <p className="mt-2 inline-flex rounded-full bg-butter px-2 py-0.5 text-[10px] font-semibold text-[#8a6a10]">Faltan 16 días</p>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2.5 px-3.5">
            {DEMO.map((d) => (
              <div key={d.title}>
                <div className={`relative flex aspect-[4/5] items-center justify-center rounded-[16px] bg-gradient-to-br ${d.bg}`}>
                  <GiftIcon size={30} className={`text-rose/40 ${d.reserved ? "opacity-50" : ""}`} />
                  {d.heart && (
                    <span className="absolute top-1.5 right-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-white/80 text-rose">
                      <Heart size={12} filled />
                    </span>
                  )}
                  {d.reserved && (
                    <span className="absolute bottom-1.5 left-1.5 rounded-full bg-white/85 px-2 py-0.5 text-[9px] font-semibold">Reservado</span>
                  )}
                </div>
                <p className="mt-1 text-[8px] font-semibold tracking-wide text-ink-2 uppercase">{d.store}</p>
                <p className="text-[11px] leading-tight font-semibold">{d.title}</p>
                <p className="text-[10px] text-ink-2">{d.price}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <>
      <PublicHeader cta={{ href: "/login", label: "Entrar" }} />
      <main className="mx-auto w-full max-w-5xl flex-1 px-5">
        <section className="grid items-center gap-14 pt-12 pb-16 md:grid-cols-[1.1fr_1fr] md:pt-20">
          <div className="text-center md:text-left">
            <span className="chip bg-white text-rose shadow-sm">
              <Bow className="h-4 w-4" /> Wishlist de cualquier tienda
            </span>
            <h1 className="serif-soft mt-5 text-[52px] leading-[0.98] font-semibold md:text-[68px]">
              Todo lo que querés, <span className="text-rose">en un solo link.</span>
            </h1>
            <p className="mx-auto mt-5 max-w-md text-[19px] text-ink-2 md:mx-0">
              Guardá tus antojos de cualquier tienda, armá tu lista y compartila en tu historia. Tus amigas
              reservan y nadie repite.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center md:justify-start">
              <Link href="/login" className="btn-primary btn-lg">
                Crear mi wishlist gratis
              </Link>
              <a href="#como-funciona" className="btn-gray btn-lg">
                Cómo funciona
              </a>
            </div>
          </div>
          <PhoneMockup />
        </section>

        <section id="como-funciona" className="pb-20">
          <h2 className="serif-soft text-center text-[38px] font-semibold">Así de fácil</h2>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {FEATURES.map(({ icon: Icon, title, body, tone }) => (
              <div key={title} className="card p-6">
                <span className={`flex h-12 w-12 items-center justify-center rounded-[14px] ${tone}`}>
                  <Icon size={24} />
                </span>
                <h3 className="mt-4 text-[20px] font-bold tracking-tight">{title}</h3>
                <p className="mt-1.5 text-ink-2">{body}</p>
              </div>
            ))}
          </div>
          <div className="card mt-10 flex flex-col items-center bg-gradient-to-br from-rose-soft via-white to-lilac-soft px-6 py-10 text-center">
            <Bow className="h-12 w-12" />
            <p className="serif-soft mt-3 text-[32px] leading-tight font-semibold">Tu próximo cumple, resuelto.</p>
            <Link href="/login" className="btn-primary btn-lg mt-6">
              Empezar ahora
            </Link>
            <p className="mt-4 text-[13px] text-ink-2">Tip: en el iPhone, tocá Compartir → “Agregar a inicio” y se abre como una app.</p>
          </div>
        </section>
      </main>
      <footer className="pb-[max(2rem,env(safe-area-inset-bottom))] text-center text-[13px] text-ink-2">
        Hecho con cariño en Buenos Aires
      </footer>
    </>
  );
}
