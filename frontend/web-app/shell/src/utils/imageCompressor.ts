// Lazy-loading typed TypeScript wrapper for the Rust/WebAssembly image compressor (NFR-21, UT-183).
// Resizes images to max 1600px width and compresses to JPEG targeting <500 KB before S3 upload.

export const DEFAULT_MAX_WIDTH = 1600;
export const DEFAULT_MAX_BYTES = 500_000;
export const MAX_FALLBACK_BYTES = 5 * 1024 * 1024; // 5 MB safety cap when Wasm is unavailable

export interface WasmImageCompressorModule {
    default: (moduleOrPath?: string | URL | Response | BufferSource | WebAssembly.Module) => Promise<unknown>;
    compress_image: (input: Uint8Array, maxWidth: number, maxBytes: number) => Uint8Array;
}

export interface ImageCompressionOptions {
    /** Maximum output image width in pixels. Defaults to 1600. */
    maxWidth?: number;
    /** Optional maximum output image height in pixels (preserves aspect ratio within maxWidth x maxHeight). */
    maxHeight?: number;
    /** Target maximum output size in bytes. Defaults to 500,000 (<500 KB). */
    maxBytes?: number;
    /** Maximum raw file size allowed if Wasm fails to load. Defaults to 5 MB. */
    maxFallbackBytes?: number;
    /** Optional module loader override (used by unit tests or custom hosts). */
    loadModule?: () => Promise<WasmImageCompressorModule>;
}

export interface CompressedImageResult {
    file: File;
    usedWasm: boolean;
    originalBytes: number;
    outputBytes: number;
}

export class ImageTooLargeError extends Error {
    constructor(
        public readonly actualBytes: number,
        public readonly maxBytes: number,
        message = `Image size (${actualBytes} bytes) exceeds the ${maxBytes}-byte limit because the WebAssembly compressor is unavailable.`,
    ) {
        super(message);
        this.name = 'ImageTooLargeError';
    }
}

let cachedModulePromise: Promise<WasmImageCompressorModule> | null = null;

function resolveWasmModuleUrl(): string {
    const base = import.meta.env.BASE_URL ?? '/';
    const normalizedBase = base.endsWith('/') ? base : `${base}/`;
    return `${normalizedBase}wasm/wasm_image_compressor.js`;
}

async function defaultImportWasm(): Promise<WasmImageCompressorModule> {
    const moduleUrl = resolveWasmModuleUrl();
    const mod = (await import(/* @vite-ignore */ moduleUrl)) as WasmImageCompressorModule;
    await mod.default();
    return mod;
}

/**
 * Lazily loads and initializes the WebAssembly image compressor once,
 * caching the in-flight/resolved promise across calls. If initialization fails,
 * the cache is cleared so subsequent attempts can retry.
 */
export function loadImageCompressor(
    loader: () => Promise<WasmImageCompressorModule> = defaultImportWasm,
): Promise<WasmImageCompressorModule> {
    if (!cachedModulePromise) {
        cachedModulePromise = Promise.resolve()
            .then(() => loader())
            .catch((error: unknown) => {
                cachedModulePromise = null;
                throw error;
            });
    }
    return cachedModulePromise;
}

/** Clears the cached Wasm loader promise (primarily for unit tests). */
export function resetImageCompressorCache(): void {
    cachedModulePromise = null;
}

function toJpegFileName(name: string): string {
    const trimmed = name.trim();
    if (!trimmed) return 'image.jpg';
    const dotIndex = trimmed.lastIndexOf('.');
    const stem = dotIndex > 0 ? trimmed.slice(0, dotIndex) : trimmed;
    return `${stem}.jpg`;
}

function enforceFallbackLimit(file: File, maxFallbackBytes: number): CompressedImageResult {
    if (file.size > maxFallbackBytes) {
        throw new ImageTooLargeError(file.size, maxFallbackBytes);
    }
    return {
        file,
        usedWasm: false,
        originalBytes: file.size,
        outputBytes: file.size,
    };
}

async function resolveBoundedMaxWidth(
    file: File,
    maxWidth: number,
    maxHeight?: number,
): Promise<number> {
    if (!maxHeight || typeof createImageBitmap !== 'function') {
        return maxWidth;
    }

    let bitmap: ImageBitmap | null = null;
    try {
        bitmap = await createImageBitmap(file);
        if (bitmap.height > maxHeight && bitmap.width > 0) {
            const widthForMaxHeight = Math.max(1, Math.round((maxHeight * bitmap.width) / bitmap.height));
            return Math.min(maxWidth, widthForMaxHeight);
        }
        return maxWidth;
    } catch {
        return maxWidth;
    } finally {
        bitmap?.close();
    }
}

/**
 * Compresses an image file client-side using the lazy-loaded Wasm module.
 * Falls back to the original file if the Wasm module cannot be loaded or fails,
 * enforcing `maxFallbackBytes` so oversized uploads are rejected before reaching S3.
 */
export async function compressImage(
    file: File,
    options: ImageCompressionOptions = {},
): Promise<CompressedImageResult> {
    const maxWidth = options.maxWidth ?? DEFAULT_MAX_WIDTH;
    const maxBytes = options.maxBytes ?? DEFAULT_MAX_BYTES;
    const maxFallbackBytes = options.maxFallbackBytes ?? MAX_FALLBACK_BYTES;

    let wasm: WasmImageCompressorModule;
    try {
        wasm = await loadImageCompressor(options.loadModule);
    } catch (error) {
        console.warn('Wasm image compressor failed to load; applying size-limited fallback.', error);
        return enforceFallbackLimit(file, maxFallbackBytes);
    }

    try {
        const effectiveMaxWidth = await resolveBoundedMaxWidth(file, maxWidth, options.maxHeight);
        const inputBytes = new Uint8Array(await file.arrayBuffer());
        const compressedBytes = wasm.compress_image(inputBytes, effectiveMaxWidth, maxBytes);
        const copy = new Uint8Array(compressedBytes.byteLength);
        copy.set(compressedBytes);
        const compressedFile = new File([copy], toJpegFileName(file.name), {
            type: 'image/jpeg',
            lastModified: file.lastModified,
        });

        return {
            file: compressedFile,
            usedWasm: true,
            originalBytes: file.size,
            outputBytes: compressedFile.size,
        };
    } catch (error) {
        console.warn('Wasm image compression failed; applying size-limited fallback.', error);
        return enforceFallbackLimit(file, maxFallbackBytes);
    }
}
