const TONES = ["tone-lilac", "tone-sky", "tone-peach", "tone-blush"] as const;

export type Tone = (typeof TONES)[number];

function hashString(value: string) {
  let hash = 0;
  for (let i = 0; i < value.length; i++) hash = (hash * 31 + value.charCodeAt(i)) | 0;
  return Math.abs(hash);
}

export function toneFor(seed: string): Tone {
  return TONES[hashString(seed) % TONES.length];
}
