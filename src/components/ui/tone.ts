/** Tonos pastel definidos en globals.css (utilidades tone-*). */
const TONES = ["tone-lilac", "tone-sky", "tone-peach", "tone-blush"] as const;

export type Tone = (typeof TONES)[number];

/** Hash estable y barato (no criptográfico) para elegir un tono por texto. */
function hashString(value: string) {
  let hash = 0;
  for (let i = 0; i < value.length; i++) hash = (hash * 31 + value.charCodeAt(i)) | 0;
  return Math.abs(hash);
}

/** El mismo texto (nombre, id) siempre recibe el mismo tono. */
export function toneFor(seed: string): Tone {
  return TONES[hashString(seed) % TONES.length];
}
