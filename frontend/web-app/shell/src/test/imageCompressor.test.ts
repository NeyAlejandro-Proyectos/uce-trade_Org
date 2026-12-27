import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
    compressImage,
    DEFAULT_MAX_BYTES,
    DEFAULT_MAX_WIDTH,
    ImageTooLargeError,
    resetImageCompressorCache,
    type WasmImageCompressorModule,
} from '../utils/imageCompressor';
import { uploadAvatarImage } from '../api/profileApi';
import { uploadVentureImage } from '../api/ventureApi';

function createImageFile(name: string, sizeBytes: number, type = 'image/png'): File {
    const data = new Uint8Array(sizeBytes);
    data.fill(7);
    return new File([data], name, { type });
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

    it('compresses avatar and venture gallery images before requesting presigned S3 upload URLs', async () => {
        const compressedOutput = new Uint8Array([0xff, 0xd8, 0xff, 0xd9]);
        const compressSpy = vi.fn().mockReturnValue(compressedOutput);
        const loadModule = vi.fn().mockResolvedValue({
            default: vi.fn().mockResolvedValue(undefined),
            compress_image: compressSpy,
        } satisfies WasmImageCompressorModule);

        const callOrder: string[] = [];
        compressSpy.mockImplementation(() => {
            callOrder.push('compress');
            return compressedOutput;
        });

        const fetchMock = vi.fn().mockImplementation(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = String(input);
            if (url.endsWith('/api/v1/media/presign')) {
                callOrder.push(`presign:${JSON.parse(String(init?.body)).purpose}`);
                return new Response(
                    JSON.stringify({
                        uploadUrl: 'https://s3.example.com/upload',
                        publicUrl: 'https://cdn.example.com/image.jpg',
                        key: 'uploads/image.jpg',
                    }),
                    { status: 200, headers: { 'Content-Type': 'application/json' } },
                );
            }
            callOrder.push('s3-put');
            return new Response(null, { status: 200 });
        });
        vi.stubGlobal('fetch', fetchMock);

        await uploadAvatarImage(createImageFile('me.png', 1500), { loadModule });
        await uploadVentureImage(createImageFile('venture-1.png', 2500), { loadModule });

        expect(callOrder).toEqual([
            'compress',
            'presign:AVATAR',
            's3-put',
            'compress',
            'presign:VENTURE_GALLERY',
            's3-put',
        ]);
        expect(loadModule).toHaveBeenCalledTimes(1);
    });
});
