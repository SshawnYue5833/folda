let counter = 0;

export function createId(prefix = 'id'): string {
  counter = (counter + 1) % 100000;
  const time = Date.now().toString(36);
  const random = Math.random().toString(36).slice(2, 8);
  const seq = counter.toString(36);
  return `${prefix}_${time}_${random}${seq}`;
}

export function createStableId(prefix: string, seed: string): string {
  let hash = 0;
  const value = String(seed || '');
  for (let index = 0; index < value.length; index += 1) {
    hash = (hash * 31 + value.charCodeAt(index)) >>> 0;
  }
  return `${prefix}_${hash.toString(36)}`;
}
