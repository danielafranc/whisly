import { ImageResponse } from "next/og";

/** Ícono de app: moño blanco sobre degradado rosa (estilo ícono iOS). */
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
          background: "linear-gradient(145deg, #ff9cc2 0%, #e04a80 55%, #b98cf0 120%)",
        }}
      >
        <svg width={size * 0.62} height={size * 0.62} viewBox="0 0 48 48">
          <path d="M24 21c-4-6-14-11-17-7.5S9 27 24 24.5C39 27 44 17 41 13.5S28 15 24 21z" fill="white" />
          <path d="M22 25l-7 15 5-1.5 2.5 3.5L25 27zM26 25l7 15-5-1.5-2.5 3.5L23 27z" fill="white" />
          <ellipse cx="24" cy="22.5" rx="4" ry="3.6" fill="#ffe1ec" />
        </svg>
      </div>
    ),
    { width: size, height: size },
  );
}
