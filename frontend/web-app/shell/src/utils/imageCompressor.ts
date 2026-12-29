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

function computeEffectiveMaxWidth(
    width: number,
    height: number,
    maxWidth: number,
    maxHeight?: number,
): number {
    if (maxHeight && height > maxHeight && width > 0) {
        const widthForMaxHeight = Math.max(1, Math.round((maxHeight * width) / height));
        return Math.min(maxWidth, widthForMaxHeight);
    }
    return maxWidth;
}

const EXIF_HEADER = [0x45, 0x78, 0x69, 0x66, 0x00, 0x00] as const;

function isJpegStart(bytes: Uint8Array): boolean {
    return bytes.byteLength >= 4 && bytes[0] === 0xff && bytes[1] === 0xd8;
}

function isImageDataStart(marker: number): boolean {
    // EOI (0xD9) or SOS (0xDA): stop scanning before entropy-coded image data.
    return marker === 0xd9 || marker === 0xda;
}

function isStandaloneMarker(marker: number): boolean {
    // Standalone markers without a length field (TEM, RST0-RST7, SOI).
    return marker === 0x01 || (marker >= 0xd0 && marker <= 0xd8);
}

function hasExifHeader(bytes: Uint8Array, headerOffset: number): boolean {
    return EXIF_HEADER.every((expected, index) => bytes[headerOffset + index] === expected);
}

function readNextJpegMarker(
    bytes: Uint8Array,
    startOffset: number,
): { marker: number; nextOffset: number } | null {
    if (bytes[startOffset] !== 0xff) {
        return null;
    }
    let offset = startOffset;
    while (offset < bytes.byteLength && bytes[offset] === 0xff) {
        offset += 1;
    }
    if (offset >= bytes.byteLength) {
        return null;
    }
    return { marker: bytes[offset], nextOffset: offset + 1 };
}

function readSegmentBounds(
    view: DataView,
    offset: number,
    byteLength: number,
): { length: number; end: number } | null {
    if (offset + 2 > byteLength) {
        return null;
    }
    const length = view.getUint16(offset, false);
    const end = offset + length;
    if (length < 2 || end > byteLength) {
        return null;
    }
    return { length, end };
}

function readIfdOrientation(
    view: DataView,
    ifdStart: number,
    segmentEnd: number,
    littleEndian: boolean,
): number {
    if (ifdStart + 2 > segmentEnd) {
        return 1;
    }

    const entryCount = view.getUint16(ifdStart, littleEndian);
    for (let i = 0; i < entryCount; i += 1) {
        const entryOffset = ifdStart + 2 + i * 12;
        if (entryOffset + 12 > segmentEnd) {
            break;
        }
        if (view.getUint16(entryOffset, littleEndian) === 0x0112) {
            const orientation = view.getUint16(entryOffset + 8, littleEndian);
            return orientation >= 1 && orientation <= 8 ? orientation : 1;
        }
    }
    return 1;
}

function parseExifApp1Orientation(
    view: DataView,
    tiffStart: number,
    segmentEnd: number,
): number | null {
    const byteOrder = view.getUint16(tiffStart, false);
    if (byteOrder !== 0x4949 && byteOrder !== 0x4d4d) {
        return null;
    }
    const littleEndian = byteOrder === 0x4949;
    if (view.getUint16(tiffStart + 2, littleEndian) !== 0x002a) {
        return null;
    }

    const ifdOffset = view.getUint32(tiffStart + 4, littleEndian);
    return readIfdOrientation(view, tiffStart + ifdOffset, segmentEnd, littleEndian);
}

function readSegmentOrientation(
    bytes: Uint8Array,
    view: DataView,
    marker: number,
    lengthOffset: number,
    segment: { length: number; end: number },
): number | null {
    // APP1 segment with "Exif\0\0" header.
    if (marker !== 0xe1 || segment.length < 16 || !hasExifHeader(bytes, lengthOffset + 2)) {
        return null;
    }
    return parseExifApp1Orientation(view, lengthOffset + 8, segment.end);
}

/**
 * Reads the EXIF Orientation tag (0x0112) from a JPEG byte array.
 * Returns 1 (normal) for non-JPEG inputs or when no valid orientation tag is present.
 */
export function readExifOrientation(bytes: Uint8Array): number {
    if (!isJpegStart(bytes)) {
        return 1;
    }

    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    let offset = 2;

    while (offset < bytes.byteLength) {
        const next = readNextJpegMarker(bytes, offset);
        if (!next || isImageDataStart(next.marker)) {
            break;
        }
        offset = next.nextOffset;
        if (isStandaloneMarker(next.marker)) {
            continue;
        }

        const segment = readSegmentBounds(view, offset, bytes.byteLength);
        if (!segment) {
            break;
        }

        const orientation = readSegmentOrientation(bytes, view, next.marker, offset, segment);
        if (orientation !== null) {
            return orientation;
        }

        offset = segment.end;
    }

    return 1;
}

/**
 * Applies the canvas 2D transform matching a TIFF/EXIF orientation tag (2..8)
 * when the bitmap was decoded without automatic browser EXIF orientation.
 */
export function applyExifOrientationTransform(
    ctx: CanvasRenderingContext2D,
    orientation: number,
    width: number,
    height: number,
): void {
    switch (orientation) {
        case 2:
            ctx.transform(-1, 0, 0, 1, width, 0);
            break;
        case 3:
            ctx.transform(-1, 0, 0, -1, width, height);
            break;
        case 4:
            ctx.transform(1, 0, 0, -1, 0, height);
            break;
        case 5:
            ctx.transform(0, 1, 1, 0, 0, 0);
            break;
        case 6:
            ctx.transform(0, 1, -1, 0, height, 0);
            break;
        case 7:
            ctx.transform(0, -1, -1, 0, height, width);
            break;
        case 8:
            ctx.transform(0, -1, 1, 0, 0, width);
            break;
        default:
            break;
    }
}

async function decodeOrientedBitmap(
    file: File,
): Promise<{ bitmap: ImageBitmap; appliedByBrowser: boolean }> {
    try {
        const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
        return { bitmap, appliedByBrowser: true };
    } catch {
        const bitmap = await createImageBitmap(file);
        return { bitmap, appliedByBrowser: false };
    }
}

function canvasToJpegBytes(canvas: HTMLCanvasElement): Promise<Uint8Array | null> {
    if (typeof canvas.toBlob !== 'function') {
        return Promise.resolve(null);
    }
    return new Promise((resolve) => {
        canvas.toBlob(
            (blob) => {
                if (!blob) {
                    resolve(null);
                    return;
                }
                blob.arrayBuffer()
                    .then((buffer) => resolve(new Uint8Array(buffer)))
                    .catch(() => resolve(null));
            },
            'image/jpeg',
            0.95,
        );
    });
}

/**
 * Re-renders JPEGs with EXIF orientation != 1 onto a canvas so pixel data is upright
 * before the Wasm compressor decodes and strips metadata.
 */
async function normalizeImageOrientation(
    file: File,
    inputBytes: Uint8Array,
    maxWidth: number,
    maxHeight?: number,
): Promise<{ bytes: Uint8Array; effectiveMaxWidth: number } | null> {
    const orientation = readExifOrientation(inputBytes);
    if (orientation === 1 || typeof createImageBitmap !== 'function' || typeof document === 'undefined') {
        return null;
    }

    let bitmap: ImageBitmap | null = null;
    try {
        const decoded = await decodeOrientedBitmap(file);
        bitmap = decoded.bitmap;

        const swapsDimensions = !decoded.appliedByBrowser && orientation >= 5 && orientation <= 8;
        const canvasWidth = swapsDimensions ? bitmap.height : bitmap.width;
        const canvasHeight = swapsDimensions ? bitmap.width : bitmap.height;
        if (canvasWidth <= 0 || canvasHeight <= 0) {
            return null;
        }

        const canvas = document.createElement('canvas');
        canvas.width = canvasWidth;
        canvas.height = canvasHeight;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
            return null;
        }

        if (!decoded.appliedByBrowser) {
            applyExifOrientationTransform(ctx, orientation, bitmap.width, bitmap.height);
        }
        ctx.drawImage(bitmap, 0, 0);

        const normalizedBytes = await canvasToJpegBytes(canvas);
        if (!normalizedBytes) {
            return null;
        }

        return {
            bytes: normalizedBytes,
            effectiveMaxWidth: computeEffectiveMaxWidth(canvasWidth, canvasHeight, maxWidth, maxHeight),
        };
    } catch {
        return null;
    } finally {
        bitmap?.close();
    }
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
        const decoded = await decodeOrientedBitmap(file);
        bitmap = decoded.bitmap;
        return computeEffectiveMaxWidth(bitmap.width, bitmap.height, maxWidth, maxHeight);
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
        const rawBytes = new Uint8Array(await file.arrayBuffer());
        const normalized = await normalizeImageOrientation(file, rawBytes, maxWidth, options.maxHeight);
        const inputBytes = normalized?.bytes ?? rawBytes;
        const effectiveMaxWidth = normalized
            ? normalized.effectiveMaxWidth
            : await resolveBoundedMaxWidth(file, maxWidth, options.maxHeight);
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
