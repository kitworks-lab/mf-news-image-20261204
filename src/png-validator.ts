const PNG_SIGNATURE = Uint8Array.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
]);

const MAX_PNG_BYTES = 1_048_576;
const MAX_PNG_WIDTH = 1024;
const MAX_PNG_HEIGHT = 1024;

interface PngChunkInfo {
  readonly type: string;
  readonly length: number;
  readonly offset: number;
}

interface PngMetadata {
  readonly width: number;
  readonly height: number;
  readonly bitDepth: number;
  readonly colorType: number;
  readonly byteLength: number;
  readonly chunks: readonly PngChunkInfo[];
}

class PngValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'PngValidationError';
  }
}

const CRC_TABLE = new Uint32Array(256);
for (let n = 0; n < 256; n += 1) {
  let c = n;
  for (let k = 0; k < 8; k += 1) {
    c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  CRC_TABLE[n] = c >>> 0;
}

function crc32(bytes: Uint8Array, start = 0, end = bytes.length): number {
  let c = 0xffffffff;
  for (let i = start; i < end; i += 1) {
    c = CRC_TABLE[(c ^ bytes[i]!) & 0xff]! ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function readUint32BE(bytes: Uint8Array, offset: number): number {
  return (
    ((bytes[offset]! << 24) |
      (bytes[offset + 1]! << 16) |
      (bytes[offset + 2]! << 8) |
      bytes[offset + 3]!) >>>
    0
  );
}

function validatePngBuffer(
  buffer: Uint8Array,
  options?: {
    readonly maxBytes?: number;
    readonly maxWidth?: number;
    readonly maxHeight?: number;
  },
): PngMetadata {
  const maxBytes = options?.maxBytes ?? MAX_PNG_BYTES;
  const maxWidth = options?.maxWidth ?? MAX_PNG_WIDTH;
  const maxHeight = options?.maxHeight ?? MAX_PNG_HEIGHT;

  if (buffer.byteLength === 0) {
    throw new PngValidationError('PNG buffer is empty');
  }
  if (buffer.byteLength > maxBytes) {
    throw new PngValidationError(
      `PNG exceeds maximum byte size (${buffer.byteLength} > ${maxBytes})`,
    );
  }
  if (buffer.byteLength < PNG_SIGNATURE.length + 12) {
    throw new PngValidationError('PNG buffer is too short to contain header');
  }

  for (let i = 0; i < PNG_SIGNATURE.length; i += 1) {
    if (buffer[i] !== PNG_SIGNATURE[i]) {
      throw new PngValidationError('Invalid PNG 8-byte signature');
    }
  }

  let offset = PNG_SIGNATURE.length;
  const chunks: PngChunkInfo[] = [];
  let width = 0;
  let height = 0;
  let bitDepth = 0;
  let colorType = 0;
  let hasIdat = false;
  let hasIend = false;

  while (offset < buffer.byteLength) {
    if (hasIend) {
      throw new PngValidationError(
        `Unexpected trailing data after IEND chunk (${buffer.byteLength - offset} extra bytes)`,
      );
    }
    if (offset + 12 > buffer.byteLength) {
      throw new PngValidationError(`Truncated PNG chunk header at offset ${offset}`);
    }

    const length = readUint32BE(buffer, offset);
    if (length > 0x7fffffff) {
      throw new PngValidationError(`Invalid chunk length ${length} at offset ${offset}`);
    }

    const typeOffset = offset + 4;
    const dataOffset = offset + 8;
    const crcOffset = dataOffset + length;
    const nextOffset = crcOffset + 4;

    if (nextOffset > buffer.byteLength) {
      throw new PngValidationError(
        `Truncated PNG chunk body at offset ${offset} (declared length ${length})`,
      );
    }

    let type = '';
    for (let i = 0; i < 4; i += 1) {
      const code = buffer[typeOffset + i]!;
      const isAlpha = (code >= 65 && code <= 90) || (code >= 97 && code <= 122);
      if (!isAlpha) {
        throw new PngValidationError(`Invalid non-ASCII chunk type byte at offset ${typeOffset + i}`);
      }
      type += String.fromCharCode(code);
    }

    const expectedCrc = readUint32BE(buffer, crcOffset);
    const computedCrc = crc32(buffer, typeOffset, crcOffset);
    if (expectedCrc !== computedCrc) {
      throw new PngValidationError(
        `CRC-32 mismatch in ${type} chunk at offset ${offset}: expected 0x${expectedCrc.toString(16).padStart(8, '0')}, computed 0x${computedCrc.toString(16).padStart(8, '0')}`,
      );
    }

    if (chunks.length === 0) {
      if (type !== 'IHDR') {
        throw new PngValidationError(`First PNG chunk must be IHDR, got ${type}`);
      }
      if (length !== 13) {
        throw new PngValidationError(`IHDR chunk must be 13 bytes, got ${length}`);
      }
      width = readUint32BE(buffer, dataOffset);
      height = readUint32BE(buffer, dataOffset + 4);
      bitDepth = buffer[dataOffset + 8]!;
      colorType = buffer[dataOffset + 9]!;
      const compression = buffer[dataOffset + 10]!;
      const filter = buffer[dataOffset + 11]!;
      const interlace = buffer[dataOffset + 12]!;

      if (width < 1 || height < 1) {
        throw new PngValidationError(`Invalid PNG dimensions ${width}x${height}`);
      }
      if (width > maxWidth || height > maxHeight) {
        throw new PngValidationError(
          `PNG dimensions ${width}x${height} exceed maximum ${maxWidth}x${maxHeight}`,
        );
      }
      if (compression !== 0 || filter !== 0 || (interlace !== 0 && interlace !== 1)) {
        throw new PngValidationError(
          `Unsupported IHDR flags (compression=${compression}, filter=${filter}, interlace=${interlace})`,
        );
      }
    } else if (type === 'IHDR') {
      throw new PngValidationError('Duplicate IHDR chunk');
    }

    if (type === 'IDAT') {
      hasIdat = true;
    } else if (type === 'IEND') {
      if (length !== 0) {
        throw new PngValidationError(`IEND chunk must have length 0, got ${length}`);
      }
      hasIend = true;
    }

    chunks.push({ type, length, offset });
    offset = nextOffset;
  }

  if (chunks.length === 0) {
    throw new PngValidationError('PNG contains no chunks');
  }
  if (!hasIdat) {
    throw new PngValidationError('PNG is missing required IDAT chunk');
  }
  if (!hasIend) {
    throw new PngValidationError('PNG is missing required IEND chunk');
  }

  return {
    width,
    height,
    bitDepth,
    colorType,
    byteLength: buffer.byteLength,
    chunks,
  };
}

module.exports = {
  PNG_SIGNATURE,
  MAX_PNG_BYTES,
  MAX_PNG_WIDTH,
  MAX_PNG_HEIGHT,
  PngValidationError,
  crc32,
  validatePngBuffer,
};
