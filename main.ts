const { randomBytes } = require('node:crypto');
const { chmod, mkdir, readFile, rename, unlink, writeFile } = require('node:fs/promises');
const { join, resolve } = require('node:path');
const { validatePngBuffer } = require('./src/png-validator.ts');

const SOURCE_IMAGE = join(__dirname, 'entry.png');

interface EmittedEntry {
  readonly outputPath: string;
  readonly metadata: {
    readonly width: number;
    readonly height: number;
    readonly byteLength: number;
    readonly chunks: readonly { readonly type: string }[];
  };
}

async function emitEntryImage(outputDir: string): Promise<EmittedEntry> {
  const bytes: Buffer = await readFile(SOURCE_IMAGE);
  const metadata = validatePngBuffer(bytes);

  const resolvedOutDir = resolve(outputDir);
  await mkdir(resolvedOutDir, { recursive: true });

  const finalPath = join(resolvedOutDir, 'entry.png');
  const tempPath = join(
    resolvedOutDir,
    `.entry-${process.pid}-${randomBytes(6).toString('hex')}.tmp`,
  );

  try {
    await writeFile(tempPath, bytes, { mode: 0o644 });
    await chmod(tempPath, 0o644);
    await rename(tempPath, finalPath);
    await chmod(finalPath, 0o644);
  } catch (error) {
    await unlink(tempPath).catch(() => undefined);
    throw error;
  }

  return { outputPath: finalPath, metadata };
}

if (require.main === module) {
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
  emitEntryImage(outputDir)
    .then(({ outputPath, metadata }) => {
      console.log(
        `Wrote ${outputPath} (${metadata.width}x${metadata.height}, ${metadata.byteLength} bytes, ${metadata.chunks.length} chunks verified)`,
      );
    })
    .catch((err: unknown) => {
      console.error(err);
      process.exitCode = 1;
    });
}

module.exports = { emitEntryImage };
