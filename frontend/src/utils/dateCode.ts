export function getDateCode(date: Date): string {
  const y = date.getFullYear(),
    m = date.getMonth() + 1,
    day = date.getDate();
  let h = (((y & 0xff) << 16) | (m << 8) | day) ^ 0x7a3f;
  h = Math.imul(h ^ (h >>> 16), 0x45d9f3b) >>> 0;
  h = Math.imul(h ^ (h >>> 16), 0x45d9f3b) >>> 0;
  h = (h ^ (h >>> 16)) >>> 0;
  return (h & 0xffff).toString(16).toUpperCase().padStart(4, "0");
}
