/**
 * Simulated network latency. Everything in this demo is local, so this
 * is only here to make loading, pending and error states visible.
 */
export function latency(min = 450, max = 1100): Promise<void> {
  const ms = min + Math.random() * (max - min);
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export const randomId = (prefix: string, length = 10) => {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < length; i++) out += alphabet[Math.floor(Math.random() * alphabet.length)];
  return `${prefix}${out}`;
};
