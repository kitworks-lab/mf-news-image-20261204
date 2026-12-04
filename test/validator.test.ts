const assert = require('node:assert/strict');
const { execFile } = require('node:child_process');
const { mkdtemp, readFile, rm, stat } = require('node:fs/promises');
const { tmpdir } = require('node:os');
const { dirname, join } = require('node:path');
const test = require('node:test');
const { promisify } = require('node:util');
const { deflateSync } = require('node:zlib');
const { BEATS, DISPATCHES } = require('../src/edition-data.ts');
const {
  MAX_PNG_BYTES,
  PNG_SIGNATURE,
  PngValidationError,
  crc32,
  validatePngBuffer,
} = require('../src/png-validator.ts');
const { getPinBadgePosition } = require('../src/world-map.ts');

const execFileAsync = promisify(execFile);
const REPO_ROOT = dirname(__dirname);

function buildChunk(type: string, data: Uint8Array): Buffer {
  const typeBytes = Buffer.from(type, 'ascii');
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(data.byteLength, 0);

  const payload = Buffer.concat([typeBytes, Buffer.from(data)]);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(payload), 0);

  return Buffer.concat([lenBuf, payload, crcBuf]);
}

function makeMinimalPng(width: number, height: number): Buffer {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // RGB
  ihdr[10] = 0; // compression
  ihdr[11] = 0; // filter
  ihdr[12] = 0; // interlace

  const scanline = Buffer.alloc(1 + width * 3);
  const idatData = deflateSync(scanline);

  return Buffer.concat([
    Buffer.from(PNG_SIGNATURE),
    buildChunk('IHDR', ihdr),
    buildChunk('IDAT', idatData),
    buildChunk('IEND', new Uint8Array(0)),
  ]);
}

test('PNG validator accepts a well-formed PNG and parses metadata', () => {
  const valid = makeMinimalPng(4, 2);
  const meta = validatePngBuffer(valid);
  assert.equal(meta.width, 4);
  assert.equal(meta.height, 2);
  assert.equal(meta.bitDepth, 8);
  assert.equal(meta.colorType, 2);
  assert.equal(meta.byteLength, valid.byteLength);
  assert.deepEqual(
    meta.chunks.map((c: { type: string }) => c.type),
    ['IHDR', 'IDAT', 'IEND'],
  );
});

test('PNG validator rejects corrupted CRC-32 checksum', () => {
  const corrupted = Buffer.from(makeMinimalPng(4, 2));
  corrupted[30] = corrupted[30]! ^ 0xff;
  assert.throws(
    () => validatePngBuffer(corrupted),
    (err: unknown) => err instanceof PngValidationError && /CRC-32 mismatch/.test(err.message),
  );
});

test('PNG validator rejects oversized dimensions (> 1024x1024)', () => {
  const oversized = makeMinimalPng(1025, 512);
  assert.throws(
    () => validatePngBuffer(oversized),
    (err: unknown) => err instanceof PngValidationError && /exceed maximum/.test(err.message),
  );
});

test('PNG validator rejects buffers exceeding the byte cap', () => {
  const valid = makeMinimalPng(2, 2);
  assert.throws(
    () => validatePngBuffer(valid, { maxBytes: valid.byteLength - 1 }),
    (err: unknown) => err instanceof PngValidationError && /maximum byte size/.test(err.message),
  );
});

test('PNG validator rejects trailing garbage after IEND', () => {
  const withTrailing = Buffer.concat([makeMinimalPng(2, 2), Buffer.from([0x00, 0x01])]);
  assert.throws(
    () => validatePngBuffer(withTrailing),
    (err: unknown) => err instanceof PngValidationError && /trailing data/.test(err.message),
  );
});

test('main.ts emits byte-identical valid entry.png across repeated runs', async () => {
  const dirA = await mkdtemp(join(tmpdir(), 'makefun-news-a-'));
  const dirB = await mkdtemp(join(tmpdir(), 'makefun-news-b-'));

  try {
    await execFileAsync(process.execPath, [join(REPO_ROOT, 'main.ts')], {
      cwd: REPO_ROOT,
      env: { ...process.env, MAKEFUN_OUTPUT_DIR: dirA },
    });
    await execFileAsync(process.execPath, [join(REPO_ROOT, 'main.ts')], {
      cwd: REPO_ROOT,
      env: { ...process.env, MAKEFUN_OUTPUT_DIR: dirB },
    });

    const pathA = join(dirA, 'entry.png');
    const pathB = join(dirB, 'entry.png');

    const [bytesA, bytesB, statA] = await Promise.all([
      readFile(pathA),
      readFile(pathB),
      stat(pathA),
    ]);

    assert.equal(Buffer.compare(bytesA, bytesB), 0, 'Repeated runs must be byte-identical');
    const meta = validatePngBuffer(bytesA);
    assert.equal(meta.width, 1024);
    assert.equal(meta.height, 1024);
    assert.ok(meta.byteLength <= MAX_PNG_BYTES, 'Output PNG must be <= 1 MiB');
    assert.ok((statA.mode & 0o444) !== 0, 'Output PNG must be readable');
  } finally {
    await rm(dirA, { recursive: true, force: true });
    await rm(dirB, { recursive: true, force: true });
  }
});

test('edition data has 15 unique dispatches across all 6 inhabited continents and 3+ beats', () => {
  assert.equal(DISPATCHES.length, 15, 'Must contain exactly 15 dispatches');

  const pins = new Set<number>();
  const headlines = new Set<string>();
  const continents = new Set<string>();
  const beats = new Set<string>();

  for (const d of DISPATCHES) {
    assert.ok(Number.isInteger(d.pin) && d.pin >= 1 && d.pin <= 15);
    assert.ok(!pins.has(d.pin), `Duplicate pin number: ${d.pin}`);
    pins.add(d.pin);

    assert.ok(d.dateline.trim().length > 0, `Empty dateline on pin ${d.pin}`);
    assert.ok(d.tag.trim().length > 0, `Empty tag on pin ${d.pin}`);
    assert.ok(d.headline.trim().length > 0, `Empty headline on pin ${d.pin}`);
    assert.ok(d.summary.trim().length > 0, `Empty summary on pin ${d.pin}`);
    assert.ok(!headlines.has(d.headline), `Duplicate headline: ${d.headline}`);
    headlines.add(d.headline);

    assert.ok(d.beat in BEATS, `Unknown beat ${d.beat}`);
    continents.add(d.continent);
    beats.add(d.beat);
  }

  assert.equal(continents.size, 6, 'Must cover all 6 inhabited continents');
  assert.ok(beats.size >= 3, 'Must span at least 3 editorial beats');

  const positioned = DISPATCHES.map(
    (d: { pin: number; lon: number; lat: number; pinOffsetX?: number; pinOffsetY?: number; spotlight?: boolean }) => ({
      pin: d.pin,
      ...getPinBadgePosition(d),
    }),
  );
  for (let i = 0; i < positioned.length; i += 1) {
    for (let j = i + 1; j < positioned.length; j += 1) {
      const a = positioned[i]!;
      const b = positioned[j]!;
      const dist = Math.hypot(a.badge.x - b.badge.x, a.badge.y - b.badge.y);
      assert.ok(
        dist >= a.radius + b.radius + 1,
        `Pins ${a.pin} and ${b.pin} overlap on map (${dist.toFixed(1)}px)`,
      );
    }
  }
});
