export interface ImageInfo {
  contentType: "image/png" | "image/jpeg" | "image/gif" | "image/webp";
  extension: "png" | "jpg" | "gif" | "webp";
  width: number;
  height: number;
}

/**
 * Identifies a raster image from its own bytes and reads its pixel size. What a file claims
 * to be (its name, the type a browser sent) is never trusted; anything this does not
 * recognise is not an image as far as uploads are concerned.
 */
export function readImageInfo(bytes: Buffer): ImageInfo | null {
  if (bytes.length < 24) return null;
  if (bytes.subarray(0, 8).equals(Buffer.from("89504e470d0a1a0a", "hex"))) {
    if (bytes.toString("latin1", 12, 16) !== "IHDR") return null;
    return sized("image/png", "png", bytes.readUInt32BE(16), bytes.readUInt32BE(20));
  }
  const gif = bytes.toString("latin1", 0, 6);
  if (gif === "GIF87a" || gif === "GIF89a") {
    return sized("image/gif", "gif", bytes.readUInt16LE(6), bytes.readUInt16LE(8));
  }
  if (bytes.toString("latin1", 0, 4) === "RIFF" && bytes.toString("latin1", 8, 12) === "WEBP") {
    return webp(bytes);
  }
  if (bytes[0] === 0xff && bytes[1] === 0xd8) return jpeg(bytes);
  return null;
}

function sized(
  contentType: ImageInfo["contentType"],
  extension: ImageInfo["extension"],
  width: number,
  height: number,
): ImageInfo | null {
  if (!(width > 0 && height > 0)) return null;
  return { contentType, extension, width, height };
}

function webp(bytes: Buffer): ImageInfo | null {
  if (bytes.length < 30) return null;
  const chunk = bytes.toString("latin1", 12, 16);
  if (chunk === "VP8 ") {
    return sized(
      "image/webp",
      "webp",
      bytes.readUInt16LE(26) & 0x3fff,
      bytes.readUInt16LE(28) & 0x3fff,
    );
  }
  if (chunk === "VP8L") {
    const bits = bytes.readUInt32LE(21);
    return sized("image/webp", "webp", (bits & 0x3fff) + 1, ((bits >> 14) & 0x3fff) + 1);
  }
  if (chunk === "VP8X") {
    return sized("image/webp", "webp", bytes.readUIntLE(24, 3) + 1, bytes.readUIntLE(27, 3) + 1);
  }
  return null;
}

/** Walks the JPEG segments to the frame header, which carries the size. */
function jpeg(bytes: Buffer): ImageInfo | null {
  let at = 2;
  while (at + 9 < bytes.length) {
    if (bytes[at] !== 0xff) return null;
    const marker = bytes[at + 1] ?? 0;
    if (marker === 0xff) {
      at += 1;
      continue;
    }
    const isFrame =
      marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc;
    if (isFrame) {
      return sized("image/jpeg", "jpg", bytes.readUInt16BE(at + 7), bytes.readUInt16BE(at + 5));
    }
    at += 2 + bytes.readUInt16BE(at + 2);
  }
  return null;
}
