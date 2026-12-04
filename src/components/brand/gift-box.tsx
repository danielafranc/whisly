import { useId } from "react";

/**
 * Ilustración de la caja de regalo (login y portada): bordes redondeados,
 * brillo suave y moño perlado. Es solo decorativa.
 * Los ids del SVG se generan con useId para que dos cajas en la misma
 * página no compartan degradados.
 */
export function GiftBox({ className }: { className?: string }) {
  // useId puede traer caracteres (":", "«") que no conviene usar dentro de url(#…)
  const uid = `gift${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const id = (name: string) => `${uid}-${name}`;
  const url = (name: string) => `url(#${id(name)})`;

  return (
    <svg viewBox="0 0 260 270" className={className} aria-hidden>
      <defs>
        <linearGradient id={id("body")} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#F9BACF" />
          <stop offset=".45" stopColor="#F297B8" />
          <stop offset="1" stopColor="#D66C96" />
        </linearGradient>
        <linearGradient id={id("shade")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7A1F48" stopOpacity=".26" />
          <stop offset=".2" stopColor="#7A1F48" stopOpacity="0" />
          <stop offset=".75" stopColor="#7A1F48" stopOpacity="0" />
          <stop offset="1" stopColor="#7A1F48" stopOpacity=".2" />
        </linearGradient>
        <linearGradient id={id("lid")} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#FCC7D9" />
          <stop offset=".45" stopColor="#F7A7C4" />
          <stop offset="1" stopColor="#DF7FA5" />
        </linearGradient>
        <linearGradient id={id("top")} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFE6EE" />
          <stop offset="1" stopColor="#F9BDD2" />
        </linearGradient>
        <linearGradient id={id("rib")} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset=".6" stopColor="#F6F1F8" />
          <stop offset="1" stopColor="#DCD1E4" />
        </linearGradient>
        <linearGradient id={id("bow")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset=".5" stopColor="#F2ECF6" />
          <stop offset="1" stopColor="#CDBFD9" />
        </linearGradient>
        <radialGradient id={id("knot")} cx=".38" cy=".32" r=".75">
          <stop offset="0" stopColor="#FFFFFF" />
          <stop offset="1" stopColor="#D3C6DE" />
        </radialGradient>
        <linearGradient id={id("rim")} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity=".8" />
          <stop offset=".5" stopColor="#FFFFFF" stopOpacity=".08" />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity=".35" />
        </linearGradient>
        <radialGradient id={id("ground")} cx=".5" cy=".5" r=".5">
          <stop offset="0" stopColor="#7A2E55" stopOpacity=".3" />
          <stop offset="1" stopColor="#7A2E55" stopOpacity="0" />
        </radialGradient>
        <clipPath id={id("clipTop")}>
          <rect x="30" y="72" width="200" height="34" rx="17" />
        </clipPath>
        <filter id={id("soft")} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="2.5" />
        </filter>
        <filter id={id("bowShadow")} x="-20%" y="-20%" width="140%" height="160%">
          <feDropShadow dx="0" dy="5" stdDeviation="5" floodColor="#9A4672" floodOpacity=".28" />
        </filter>
      </defs>

      {/* Sombra en el piso */}
      <ellipse cx="130" cy="252" rx="102" ry="13" fill={url("ground")} />

      {/* Cuerpo */}
      <rect x="40" y="118" width="180" height="132" rx="28" fill={url("body")} />
      <rect x="116" y="118" width="28" height="132" fill={url("rib")} />
      <rect x="40" y="118" width="180" height="132" rx="28" fill={url("shade")} />
      <rect x="43.5" y="121.5" width="173" height="125" rx="25" fill="none" stroke={url("rim")} strokeWidth="2" />
      <rect x="54" y="146" width="11" height="78" rx="5.5" fill="#FFFFFF" opacity=".5" filter={url("soft")} />
      <rect x="46" y="124" width="168" height="18" rx="9" fill="#8A2A55" opacity=".25" filter={url("soft")} />

      {/* Tapa */}
      <rect x="28" y="88" width="204" height="44" rx="20" fill={url("lid")} />
      <rect x="114" y="100" width="32" height="32" fill={url("rib")} />
      <rect x="30" y="72" width="200" height="34" rx="17" fill={url("top")} />
      <g clipPath={url("clipTop")}>
        <path d="M116 106 L119 72 H141 L144 106 Z" fill={url("rib")} />
        <rect x="30" y="84" width="200" height="9" fill="#FFFFFF" opacity=".92" />
      </g>
      <path d="M50 106.5 H210" stroke="#FFFFFF" strokeOpacity=".75" strokeWidth="2" strokeLinecap="round" />
      <rect x="44" y="113" width="58" height="5" rx="2.5" fill="#FFFFFF" opacity=".6" filter={url("soft")} />
      <ellipse cx="130" cy="92" rx="56" ry="9" fill="#A8457A" opacity=".25" filter={url("soft")} />

      {/* Moño */}
      <g filter={url("bowShadow")}>
        <path
          fill={url("bow")}
          stroke="#D8CCE2"
          strokeWidth="1.2"
          fillRule="evenodd"
          d="M128 84C108 82 70 76 62 56 55 38 70 22 90 28c18 6 32 30 38 56zM118 74C106 60 96 44 86 42c-10-1-14 7-10 14 6 10 24 16 42 18z"
        />
        <path
          fill={url("bow")}
          stroke="#D8CCE2"
          strokeWidth="1.2"
          fillRule="evenodd"
          d="M132 84c20-2 58-8 66-28 7-18-8-34-28-28-18 6-32 30-38 56zM142 74c12-14 22-30 32-32 10-1 14 7 10 14-6 10-24 16-42 18z"
        />
        <rect x="114" y="68" width="32" height="26" rx="12" fill={url("knot")} stroke="#D8CCE2" strokeWidth="1.2" />
      </g>

      {/* Destellos */}
      <path d="M227 30c.6 4.5 2.4 6.9 9 9-6.6 2.1-8.4 4.5-9 9-.6-4.5-2.4-6.9-9-9 6.6-2.1 8.4-4.5 9-9z" fill="#F2A3C1" />
      <path d="M30 58c.4 3 1.6 4.6 6 6-4.4 1.4-5.6 3-6 6-.4-3-1.6-4.6-6-6 4.4-1.4 5.6-3 6-6z" fill="#E7B5CE" />
    </svg>
  );
}
