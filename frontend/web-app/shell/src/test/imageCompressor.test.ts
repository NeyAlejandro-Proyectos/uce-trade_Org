import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
    applyExifOrientationTransform,
    compressImage,
    DEFAULT_MAX_BYTES,
    DEFAULT_MAX_WIDTH,
    ImageTooLargeError,
    readExifOrientation,
    resetImageCompressorCache,
    type WasmImageCompressorModule,
} from '../utils/imageCompressor';
import { compressMediaImage } from '../api/mediaApi';
import { compressAvatarImage } from '../api/profileApi';
import { compressVentureImage } from '../api/ventureApi';

function createImageFile(name: string, sizeBytes: number, type = 'image/png'): File {
    const data = new Uint8Array(sizeBytes);
    data.fill(7);
    return new File([data], name, { type });
}

function createJpegWithExifOrientation(orientation: number, littleEndian = true): Uint8Array<ArrayBuffer> {
    // SOI (2) + APP1 marker (2) + length (2) + "Exif\0\0" (6) + TIFF header (8) + IFD count (2) + entry (12) + next IFD (4)
    const app1Length = 2 + 6 + 8 + 2 + 12 + 4;
    const bytes = new Uint8Array(2 + 2 + app1Length);
    const view = new DataView(bytes.buffer);
    let offset = 0;

    view.setUint16(offset, 0xffd8, false); // SOI
    offset += 2;
    view.setUint16(offset, 0xffe1, false); // APP1
    offset += 2;
    view.setUint16(offset, app1Length, false);
    offset += 2;
    // "Exif\0\0"
    bytes.set([0x45, 0x78, 0x69, 0x66, 0x00, 0x00], offset);
    offset += 6;

    const tiffStart = offset;
    view.setUint16(tiffStart, littleEndian ? 0x4949 : 0x4d4d, false);
    view.setUint16(tiffStart + 2, 0x002a, littleEndian);
    view.setUint32(tiffStart + 4, 8, littleEndian); // IFD0 immediately after TIFF header

    const ifdStart = tiffStart + 8;
    view.setUint16(ifdStart, 1, littleEndian); // 1 entry
    view.setUint16(ifdStart + 2, 0x0112, littleEndian); // Orientation tag
    view.setUint16(ifdStart + 4, 3, littleEndian); // SHORT
    view.setUint32(ifdStart + 6, 1, littleEndian); // count = 1
    view.setUint16(ifdStart + 10, orientation, littleEndian);
    view.setUint32(ifdStart + 14, 0, littleEndian); // next IFD = 0

    return bytes;
}

function stubCanvas(normalizedBytes: Uint8Array<ArrayBuffer>) {
    const transform = vi.fn();
    const drawImage = vi.fn();
    const ctx = { transform, drawImage } as unknown as CanvasRenderingContext2D;
    const canvas = {
        width: 0,
        height: 0,
        getContext: vi.fn().mockReturnValue(ctx),
        toBlob: vi.fn((callback: BlobCallback) => {
            callback(new Blob([normalizedBytes], { type: 'image/jpeg' }));
        }),
    };
    const createElement = vi.fn().mockReturnValue(canvas);
    vi.stubGlobal('document', { createElement });
    return { canvas, ctx, transform, drawImage, createElement };
}

describe('imageCompressor (NFR-21, UT-183)', () => {
    beforeEach(() => {
        resetImageCompressorCache();
        vi.spyOn(console, 'warn').mockImplementation(() => {});
    });

    afterEach(() => {
        vi.restoreAllMocks();
        vi.unstubAllGlobals();
    });

    it('compresses images with Wasm and caches the lazy-loaded module promise', async () => {
        const compressedOutput = new Uint8Array([0xff, 0xd8, 0xff, 0xd9]);
        const compressSpy = vi.fn().mockReturnValue(compressedOutput);
        const wasmModule: WasmImageCompressorModule = {
            default: vi.fn().mockResolvedValue(undefined),
            compress_image: compressSpy,
        };
        const loadModule = vi.fn().mockResolvedValue(wasmModule);

        const firstFile = createImageFile('avatar.png', 2048);
        const secondFile = createImageFile('gallery-photo.webp', 4096, 'image/webp');

        const [first, second] = await Promise.all([
            compressImage(firstFile, { loadModule }),
            compressImage(secondFile, { loadModule }),
        ]);

        expect(loadModule).toHaveBeenCalledTimes(1);
        expect(compressSpy).toHaveBeenCalledTimes(2);
        expect(compressSpy).toHaveBeenNthCalledWith(
            1,
            expect.any(Uint8Array),
            DEFAULT_MAX_WIDTH,
            DEFAULT_MAX_BYTES,
        );
        expect(compressSpy).toHaveBeenNthCalledWith(
            2,
            expect.any(Uint8Array),
            DEFAULT_MAX_WIDTH,
            DEFAULT_MAX_BYTES,
        );

        expect(first.usedWasm).toBe(true);
        expect(first.file.name).toBe('avatar.jpg');
        expect(first.file.type).toBe('image/jpeg');
        expect(first.outputBytes).toBe(compressedOutput.byteLength);
        expect(first.originalBytes).toBe(2048);

        expect(second.usedWasm).toBe(true);
        expect(second.file.name).toBe('gallery-photo.jpg');
        expect(second.file.type).toBe('image/jpeg');
    });

    it('falls back to the original file when the Wasm module fails to load and size is within limit', async () => {
        const loadModule = vi.fn().mockRejectedValue(new Error('Wasm network error'));
        const smallFile = createImageFile('small-avatar.png', 1024);

        const result = await compressImage(smallFile, {
            loadModule,
            maxFallbackBytes: 2048,
        });

        expect(loadModule).toHaveBeenCalledTimes(1);
        expect(result.usedWasm).toBe(false);
        expect(result.file).toBe(smallFile);
        expect(result.originalBytes).toBe(1024);
        expect(result.outputBytes).toBe(1024);
    });

    it('throws ImageTooLargeError when the Wasm module fails to load and file exceeds fallback size limit', async () => {
        const loadModule = vi.fn().mockRejectedValue(new Error('Wasm blocked'));
        const oversizedFile = createImageFile('huge-gallery.png', 5000);

        await expect(
            compressImage(oversizedFile, {
                loadModule,
                maxFallbackBytes: 2048,
            }),
        ).rejects.toBeInstanceOf(ImageTooLargeError);

        expect(loadModule).toHaveBeenCalledTimes(1);
    });

    it('clears the cached promise after a load error so a subsequent retry can succeed', async () => {
        const failingLoader = vi.fn().mockRejectedValue(new Error('temporary failure'));
        const file = createImageFile('photo.png', 512);

        const fallbackResult = await compressImage(file, {
            loadModule: failingLoader,
            maxFallbackBytes: 1024,
        });
        expect(fallbackResult.usedWasm).toBe(false);

        const compressedOutput = new Uint8Array([0xff, 0xd8, 0xff, 0xd9]);
        const succeedingLoader = vi.fn().mockResolvedValue({
            default: vi.fn().mockResolvedValue(undefined),
            compress_image: vi.fn().mockReturnValue(compressedOutput),
        } satisfies WasmImageCompressorModule);

        const retryResult = await compressImage(file, { loadModule: succeedingLoader });
        expect(succeedingLoader).toHaveBeenCalledTimes(1);
        expect(retryResult.usedWasm).toBe(true);
    });

    it('exposes pure client-side compression helpers without performing network uploads', async () => {
        const compressedOutput = new Uint8Array([0xff, 0xd8, 0xff, 0xd9]);
        const compressSpy = vi.fn().mockReturnValue(compressedOutput);
        const loadModule = vi.fn().mockResolvedValue({
            default: vi.fn().mockResolvedValue(undefined),
            compress_image: compressSpy,
        } satisfies WasmImageCompressorModule);
        const fetchMock = vi.fn();
        vi.stubGlobal('fetch', fetchMock);

        const mediaResult = await compressMediaImage(createImageFile('raw.png', 1200), { loadModule });
        const avatarResult = await compressAvatarImage(createImageFile('me.png', 1500), { loadModule });
        const ventureResult = await compressVentureImage(createImageFile('venture-1.png', 2500), { loadModule });

        expect(mediaResult.usedWasm).toBe(true);
        expect(avatarResult.usedWasm).toBe(true);
        expect(ventureResult.usedWasm).toBe(true);
        expect(avatarResult.file.name).toBe('me.jpg');
        expect(ventureResult.file.name).toBe('venture-1.jpg');
        expect(loadModule).toHaveBeenCalledTimes(1);
        expect(compressSpy).toHaveBeenCalledTimes(3);
        expect(fetchMock).not.toHaveBeenCalled();
    });

    it('reads EXIF orientation tags for little-endian and big-endian JPEGs and defaults to 1', () => {
        expect(readExifOrientation(createJpegWithExifOrientation(6, true))).toBe(6);
        expect(readExifOrientation(createJpegWithExifOrientation(8, false))).toBe(8);
        expect(readExifOrientation(createJpegWithExifOrientation(1, true))).toBe(1);
        expect(readExifOrientation(new Uint8Array([0x89, 0x50, 0x4e, 0x47]))).toBe(1);
        expect(readExifOrientation(new Uint8Array([]))).toBe(1);
    });

    it('applies imageOrientation: from-image before Wasm compression for rotated JPEGs', async () => {
        const rawBytes = createJpegWithExifOrientation(6, true);
        const rawFile = new File([rawBytes], 'portrait.jpg', { type: 'image/jpeg' });
        const normalizedBytes = new Uint8Array([0xff, 0xd8, 0xaa, 0xbb, 0xff, 0xd9]);
        const compressedOutput = new Uint8Array([0xff, 0xd8, 0xff, 0xd9]);

        const closeSpy = vi.fn();
        const createImageBitmapMock = vi.fn().mockResolvedValue({
            width: 300,
            height: 600,
            close: closeSpy,
        });
        vi.stubGlobal('createImageBitmap', createImageBitmapMock);
        const { canvas, transform, drawImage } = stubCanvas(normalizedBytes);

        const compressSpy = vi.fn().mockReturnValue(compressedOutput);
        const loadModule = vi.fn().mockResolvedValue({
            default: vi.fn().mockResolvedValue(undefined),
            compress_image: compressSpy,
        } satisfies WasmImageCompressorModule);

        await compressImage(rawFile, { loadModule, maxWidth: 512, maxHeight: 512, maxBytes: 500_000 });

        expect(createImageBitmapMock).toHaveBeenCalledWith(rawFile, { imageOrientation: 'from-image' });
        expect(canvas.width).toBe(300);
        expect(canvas.height).toBe(600);
        expect(transform).not.toHaveBeenCalled();
        expect(drawImage).toHaveBeenCalledTimes(1);
        expect(closeSpy).toHaveBeenCalledTimes(1);
        // 300x600 constrained to maxHeight 512 -> maxWidth 256
        expect(compressSpy).toHaveBeenCalledWith(normalizedBytes, 256, 500_000);
    });

    it('falls back to EXIF canvas transform when createImageBitmap rejects options', async () => {
        const rawBytes = createJpegWithExifOrientation(6, true);
        const rawFile = new File([rawBytes], 'mobile.jpg', { type: 'image/jpeg' });
        const normalizedBytes = new Uint8Array([0xff, 0xd8, 0xcc, 0xdd, 0xff, 0xd9]);
        const compressedOutput = new Uint8Array([0xff, 0xd8, 0xff, 0xd9]);

        const closeSpy = vi.fn();
        const createImageBitmapMock = vi
            .fn()
            .mockRejectedValueOnce(new TypeError('Options not supported'))
            .mockResolvedValueOnce({
                width: 600,
                height: 300,
                close: closeSpy,
            });
        vi.stubGlobal('createImageBitmap', createImageBitmapMock);
        const { canvas, transform, drawImage } = stubCanvas(normalizedBytes);

        const compressSpy = vi.fn().mockReturnValue(compressedOutput);
        const loadModule = vi.fn().mockResolvedValue({
            default: vi.fn().mockResolvedValue(undefined),
            compress_image: compressSpy,
        } satisfies WasmImageCompressorModule);

        await compressImage(rawFile, { loadModule, maxWidth: 512, maxHeight: 512, maxBytes: 500_000 });

        expect(createImageBitmapMock).toHaveBeenNthCalledWith(1, rawFile, { imageOrientation: 'from-image' });
        expect(createImageBitmapMock).toHaveBeenNthCalledWith(2, rawFile);
        // Orientation 6 swaps 600x300 -> 300x600 and applies 90 deg CW transform
        expect(canvas.width).toBe(300);
        expect(canvas.height).toBe(600);
        expect(transform).toHaveBeenCalledWith(0, 1, -1, 0, 300, 0);
        expect(drawImage).toHaveBeenCalledTimes(1);
        expect(closeSpy).toHaveBeenCalledTimes(1);
        expect(compressSpy).toHaveBeenCalledWith(normalizedBytes, 256, 500_000);
    });

    it('applies expected canvas transforms for EXIF orientations 2..8', () => {
        const expected: Record<number, [number, number, number, number, number, number]> = {
            2: [-1, 0, 0, 1, 100, 0],
            3: [-1, 0, 0, -1, 100, 200],
            4: [1, 0, 0, -1, 0, 200],
            5: [0, 1, 1, 0, 0, 0],
            6: [0, 1, -1, 0, 200, 0],
            7: [0, -1, -1, 0, 200, 100],
            8: [0, -1, 1, 0, 0, 100],
        };

        for (const [orientation, matrix] of Object.entries(expected)) {
            const transform = vi.fn();
            applyExifOrientationTransform(
                { transform } as unknown as CanvasRenderingContext2D,
                Number(orientation),
                100,
                200,
            );
            expect(transform).toHaveBeenCalledWith(...matrix);
        }

        const noopTransform = vi.fn();
        applyExifOrientationTransform(
            { transform: noopTransform } as unknown as CanvasRenderingContext2D,
            1,
            100,
            200,
        );
        expect(noopTransform).not.toHaveBeenCalled();
    });

    it('handles readExifOrientation edge cases across markers, headers, and TIFF/IFD bounds', () => {
        // Non-JPEG, empty, too short
        expect(readExifOrientation(new Uint8Array([]))).toBe(1);
        expect(readExifOrientation(new Uint8Array([0xff, 0xd8, 0xff]))).toBe(1);
        expect(readExifOrientation(new Uint8Array([0x89, 0x50, 0x4e, 0x47]))).toBe(1);

        // Missing 0xFF marker byte after SOI
        expect(readExifOrientation(new Uint8Array([0xff, 0xd8, 0x00, 0x01]))).toBe(1);
        // Trailing 0xFF fill bytes before EOF
        expect(readExifOrientation(new Uint8Array([0xff, 0xd8, 0xff, 0xff]))).toBe(1);
        // EOI (0xD9) and SOS (0xDA) terminate scanning
        expect(readExifOrientation(new Uint8Array([0xff, 0xd8, 0xff, 0xd9]))).toBe(1);
        expect(readExifOrientation(new Uint8Array([0xff, 0xd8, 0xff, 0xda, 0x00, 0x02]))).toBe(1);

        // Standalone RST0 marker (0xD0) and extra 0xFF fill bytes before valid APP1
        const validApp1 = createJpegWithExifOrientation(3, true).slice(2);
        const withFillAndStandalone = new Uint8Array([0xff, 0xd8, 0xff, 0xff, 0xd0, ...validApp1]);
        expect(readExifOrientation(withFillAndStandalone)).toBe(3);

        // Truncated segment length, length < 2, and segment exceeding buffer length
        expect(readExifOrientation(new Uint8Array([0xff, 0xd8, 0xff, 0xe1, 0x00]))).toBe(1);
        expect(readExifOrientation(new Uint8Array([0xff, 0xd8, 0xff, 0xe1, 0x00, 0x01]))).toBe(1);
        expect(readExifOrientation(new Uint8Array([0xff, 0xd8, 0xff, 0xe1, 0x00, 0x20, 0x00]))).toBe(1);

        // Non-APP1 segment (APP0) skipped to reach APP1
        const withApp0 = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x04, 0x00, 0x00, ...validApp1]);
        expect(readExifOrientation(withApp0)).toBe(3);

        // APP1 segment too short (< 16)
        const shortApp1 = new Uint8Array([
            0xff, 0xd8, 0xff, 0xe1, 0x00, 0x08, 0x45, 0x78, 0x69, 0x66, 0x00, 0x00,
        ]);
        expect(readExifOrientation(shortApp1)).toBe(1);

        // APP1 segment without "Exif\0\0" header
        const nonExifApp1 = new Uint8Array(2 + 2 + 18);
        const nonExifView = new DataView(nonExifApp1.buffer);
        nonExifView.setUint16(0, 0xffd8, false);
        nonExifView.setUint16(2, 0xffe1, false);
        nonExifView.setUint16(4, 18, false);
        nonExifApp1.set([0x68, 0x74, 0x74, 0x70, 0x3a, 0x2f], 6); // "http:/"
        expect(readExifOrientation(nonExifApp1)).toBe(1);

        // Invalid TIFF byte order in first APP1 is skipped so a second valid APP1 is parsed
        const badByteOrder = createJpegWithExifOrientation(6, true).slice(2);
        badByteOrder[10] = 0x12;
        badByteOrder[11] = 0x34;
        expect(readExifOrientation(new Uint8Array([0xff, 0xd8, ...badByteOrder]))).toBe(1);
        expect(readExifOrientation(new Uint8Array([0xff, 0xd8, ...badByteOrder, ...validApp1]))).toBe(3);

        // Invalid TIFF magic number (!== 0x002A)
        const badMagic = createJpegWithExifOrientation(6, true).slice(2);
        badMagic[12] = 0x99;
        badMagic[13] = 0x99;
        expect(readExifOrientation(new Uint8Array([0xff, 0xd8, ...badMagic]))).toBe(1);

        // IFD start beyond segment end
        const badIfdOffset = createJpegWithExifOrientation(6, true);
        new DataView(badIfdOffset.buffer).setUint32(16, 0x0100, true);
        expect(readExifOrientation(badIfdOffset)).toBe(1);

        // IFD entry count exceeds segment bounds (truncated entry list)
        const truncatedIfd = createJpegWithExifOrientation(6, true);
        const truncatedView = new DataView(truncatedIfd.buffer);
        truncatedView.setUint16(20, 5, true); // claims 5 entries, only 1 fits
        truncatedView.setUint16(22, 0x0100, true); // non-orientation tag
        expect(readExifOrientation(truncatedIfd)).toBe(1);

        // Orientation tag 0x0112 missing
        const missingTag = createJpegWithExifOrientation(6, true);
        new DataView(missingTag.buffer).setUint16(22, 0x0100, true);
        expect(readExifOrientation(missingTag)).toBe(1);

        // Out-of-range orientation values (0 and 9)
        expect(readExifOrientation(createJpegWithExifOrientation(0, true))).toBe(1);
        expect(readExifOrientation(createJpegWithExifOrientation(9, true))).toBe(1);
    });

    it('falls back to raw bytes when canvas.toBlob is missing, returns null, or blob.arrayBuffer rejects', async () => {
        const rawBytes = createJpegWithExifOrientation(6, true);
        const rawFile = new File([rawBytes], 'rotated.jpg', { type: 'image/jpeg' });
        const compressedOutput = new Uint8Array([0xff, 0xd8, 0xff, 0xd9]);

        const createImageBitmapMock = vi.fn().mockImplementation(async () => ({
            width: 400,
            height: 200,
            close: vi.fn(),
        }));
        vi.stubGlobal('createImageBitmap', createImageBitmapMock);

        const compressSpy = vi.fn().mockReturnValue(compressedOutput);
        const loadModule = vi.fn().mockResolvedValue({
            default: vi.fn().mockResolvedValue(undefined),
            compress_image: compressSpy,
        } satisfies WasmImageCompressorModule);

        const makeCanvas = (toBlob?: unknown, ctx: unknown = { transform: vi.fn(), drawImage: vi.fn() }) => ({
            width: 0,
            height: 0,
            getContext: vi.fn().mockReturnValue(ctx),
            ...(toBlob === undefined ? {} : { toBlob }),
        });

        // 1. canvas.toBlob is not a function
        vi.stubGlobal('document', { createElement: vi.fn().mockReturnValue(makeCanvas()) });
        await compressImage(rawFile, { loadModule });
        expect(compressSpy).toHaveBeenLastCalledWith(rawBytes, DEFAULT_MAX_WIDTH, DEFAULT_MAX_BYTES);

        // 2. canvas.toBlob invokes callback with null blob
        vi.stubGlobal('document', {
            createElement: vi.fn().mockReturnValue(
                makeCanvas((cb: BlobCallback) => cb(null)),
            ),
        });
        await compressImage(rawFile, { loadModule });
        expect(compressSpy).toHaveBeenLastCalledWith(rawBytes, DEFAULT_MAX_WIDTH, DEFAULT_MAX_BYTES);

        // 3. blob.arrayBuffer() rejects
        const rejectingBlob = {
            arrayBuffer: vi.fn().mockRejectedValue(new Error('read failed')),
        } as unknown as Blob;
        vi.stubGlobal('document', {
            createElement: vi.fn().mockReturnValue(
                makeCanvas((cb: BlobCallback) => cb(rejectingBlob)),
            ),
        });
        await compressImage(rawFile, { loadModule });
        expect(compressSpy).toHaveBeenLastCalledWith(rawBytes, DEFAULT_MAX_WIDTH, DEFAULT_MAX_BYTES);

        // 4. canvas.getContext('2d') returns null
        vi.stubGlobal('document', {
            createElement: vi.fn().mockReturnValue(makeCanvas(vi.fn(), null)),
        });
        await compressImage(rawFile, { loadModule });
        expect(compressSpy).toHaveBeenLastCalledWith(rawBytes, DEFAULT_MAX_WIDTH, DEFAULT_MAX_BYTES);

        // 5. decoded bitmap has zero dimensions
        createImageBitmapMock.mockResolvedValueOnce({ width: 0, height: 200, close: vi.fn() });
        vi.stubGlobal('document', { createElement: vi.fn().mockReturnValue(makeCanvas(vi.fn())) });
        await compressImage(rawFile, { loadModule });
        expect(compressSpy).toHaveBeenLastCalledWith(rawBytes, DEFAULT_MAX_WIDTH, DEFAULT_MAX_BYTES);
    });

    it('handles bitmap decode failures, maxHeight bounding on normal images, filename edge cases, and Wasm compression errors', async () => {
        const compressedOutput = new Uint8Array([0xff, 0xd8, 0xff, 0xd9]);
        const compressSpy = vi.fn().mockReturnValue(compressedOutput);
        const loadModule = vi.fn().mockResolvedValue({
            default: vi.fn().mockResolvedValue(undefined),
            compress_image: compressSpy,
        } satisfies WasmImageCompressorModule);

        // Normal image with maxHeight bounding
        const normalFile = createImageFile('   ', 100, 'image/jpeg');
        vi.stubGlobal(
            'createImageBitmap',
            vi.fn().mockResolvedValue({ width: 400, height: 800, close: vi.fn() }),
        );
        const boundedResult = await compressImage(normalFile, { loadModule, maxWidth: 512, maxHeight: 400 });
        expect(boundedResult.file.name).toBe('image.jpg');
        expect(compressSpy).toHaveBeenLastCalledWith(expect.any(Uint8Array), 200, DEFAULT_MAX_BYTES);

        // Filename without extension and createImageBitmap failing -> falls back to maxWidth
        const noExtFile = createImageFile('photo', 100, 'image/jpeg');
        vi.stubGlobal('createImageBitmap', vi.fn().mockRejectedValue(new Error('decode error')));
        const noExtResult = await compressImage(noExtFile, { loadModule, maxWidth: 512, maxHeight: 400 });
        expect(noExtResult.file.name).toBe('photo.jpg');
        expect(compressSpy).toHaveBeenLastCalledWith(expect.any(Uint8Array), 512, DEFAULT_MAX_BYTES);

        // Rotated JPEG where createImageBitmap rejects both attempts -> falls back to raw bytes
        const rotatedFile = new File([createJpegWithExifOrientation(6, true)], 'broken.jpg', {
            type: 'image/jpeg',
        });
        vi.stubGlobal('document', { createElement: vi.fn() });
        await compressImage(rotatedFile, { loadModule, maxWidth: 512 });
        expect(compressSpy).toHaveBeenLastCalledWith(expect.any(Uint8Array), 512, DEFAULT_MAX_BYTES);

        // Wasm compress_image throws -> falls back to original file
        compressSpy.mockImplementationOnce(() => {
            throw new Error('wasm panic');
        });
        const fallbackResult = await compressImage(noExtFile, { loadModule, maxFallbackBytes: 1024 });
        expect(fallbackResult.usedWasm).toBe(false);
        expect(fallbackResult.file).toBe(noExtFile);
    });
});
