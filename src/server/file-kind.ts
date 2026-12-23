/** What a file really is, by its first bytes. The name and the type from the browser can say anything. */
export type FileKind = { kind: "pdf" } | { kind: "photo"; type: "image/jpeg" | "image/png" | "image/webp" } | { kind: "text" } | null;

const starts = (bytes: Uint8Array, signature: number[], at = 0) => signature.every((byte, i) => bytes[at + i] === byte);
const letters = (value: string) => [...value].map((c) => c.charCodeAt(0));

export function fileKind(bytes: Uint8Array): FileKind {
  // Some programs put a few bytes before the PDF header.
  if (String.fromCharCode(...bytes.subarray(0, 1024)).includes("%PDF-")) return { kind: "pdf" };
  if (starts(bytes, [0xff, 0xd8, 0xff])) return { kind: "photo", type: "image/jpeg" };
  if (starts(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return { kind: "photo", type: "image/png" };
  if (starts(bytes, letters("RIFF")) && starts(bytes, letters("WEBP"), 8)) return { kind: "photo", type: "image/webp" };
  // Programs, archives and office files have zero bytes near the start, plain text does not.
  return bytes.length && !bytes.subarray(0, 4096).includes(0) ? { kind: "text" } : null;
}

/**
 * Width times height of a photo, or null if the file does not say.
 * A tiny file can unpack into a picture that fills all the memory, so this is read before opening it.
 */
export function pixels(bytes: Uint8Array): number | null {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const u24 = (at: number) => view.getUint16(at, true) | (view.getUint8(at + 2) << 16);
  const found = fileKind(bytes);
  if (found?.kind !== "photo") return null;
  try {
    if (found.type === "image/png") return view.getUint32(16) * view.getUint32(20);
    if (found.type === "image/webp") {
      const chunk = String.fromCharCode(...bytes.subarray(12, 16));
      if (chunk === "VP8X") return (u24(24) + 1) * (u24(27) + 1);
      if (chunk === "VP8L") {
        const bits = view.getUint32(21, true);
        return ((bits & 0x3fff) + 1) * (((bits >> 14) & 0x3fff) + 1);
      }
      return (view.getUint16(26, true) & 0x3fff) * (view.getUint16(28, true) & 0x3fff);
    }
    // JPEG: walk over the segments to the one with the size.
    for (let at = 2; ; ) {
      const marker = view.getUint8(at + 1);
      if (view.getUint8(at) !== 0xff) return null;
      if (marker === 0xff) at++;
      else if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) return view.getUint16(at + 5) * view.getUint16(at + 7);
      else at += 2 + view.getUint16(at + 2);
    }
  } catch {
    return null; // The file ends too early.
  }
}
