import { ImageResponse } from "next/og";

/** Ícono de app: moño blanco de trazo sobre el orbe rosa (estilo ícono iOS). */
export function renderAppIcon(size: number) {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundImage: "radial-gradient(circle at 30% 25%, #FFC9DA 0%, #EE8DB0 40%, #D4618C 85%)",
        }}
      >
        <svg
          width={size * 0.6}
          height={size * 0.42}
          viewBox="0 0 40 28"
          fill="none"
          stroke="white"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M20 11C16 5 6 1 4 5s2 11 16 6z" />
          <path d="M20 11c4-6 14-10 16-6s-2 11-16 6z" />
          <circle cx="20" cy="11" r="2.4" />
          <path d="M18.5 13 13 25M21.5 13 27 25" />
        </svg>
      </div>
    ),
    { width: size, height: size },
  );
}
