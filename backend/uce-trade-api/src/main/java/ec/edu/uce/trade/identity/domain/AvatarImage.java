package ec.edu.uce.trade.identity.domain;

import java.util.Arrays;
import java.util.Objects;

/**
 * Validated profile photo payload (US-28 / UT-122).
 * Detects JPEG, PNG and WebP purely from magic bytes instead of trusting file extensions
 * or the HTTP {@code Content-Type} header.
 */
public record AvatarImage(byte[] bytes, String contentType, String extension) {

    public static final int MAX_AVATAR_BYTES = 2_000_000;
    public static final String TOO_LARGE_MESSAGE = "The photo must be 2 MB or smaller";
    public static final String INVALID_TYPE_MESSAGE = "Photo must be a JPEG, PNG, or WebP image";

    private static final byte[] PNG_SIGNATURE = new byte[] {
            (byte) 0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A
    };

    public AvatarImage {
        bytes = bytes == null ? new byte[0] : Arrays.copyOf(bytes, bytes.length);
    }

    @Override
    public byte[] bytes() {
        return Arrays.copyOf(bytes, bytes.length);
    }

    // Records compare arrays by reference, so the image content is compared here instead.
    @Override
    public boolean equals(Object other) {
        return other instanceof AvatarImage image
                && Arrays.equals(bytes, image.bytes)
                && Objects.equals(contentType, image.contentType)
                && Objects.equals(extension, image.extension);
    }

    @Override
    public int hashCode() {
        return Objects.hash(Arrays.hashCode(bytes), contentType, extension);
    }

    @Override
    public String toString() {
        return "AvatarImage[size=" + bytes.length + ", contentType=" + contentType
                + ", extension=" + extension + "]";
    }
    public static AvatarImage validate(byte[] rawBytes) {
        if (rawBytes == null || rawBytes.length == 0) {
            throw new IdentityValidationException("Image file must not be empty");
        }
        if (rawBytes.length > MAX_AVATAR_BYTES) {
            throw new IdentityValidationException(TOO_LARGE_MESSAGE);
        }

        if (isJpeg(rawBytes)) {
            return new AvatarImage(rawBytes, "image/jpeg", "jpg");
        }
        if (isPng(rawBytes)) {
            return new AvatarImage(rawBytes, "image/png", "png");
        }
        if (isWebp(rawBytes)) {
            return new AvatarImage(rawBytes, "image/webp", "webp");
        }

        throw new IdentityValidationException(INVALID_TYPE_MESSAGE);
    }

    private static boolean isJpeg(byte[] data) {
        return data.length >= 3
                && data[0] == (byte) 0xFF
                && data[1] == (byte) 0xD8
                && data[2] == (byte) 0xFF;
    }

    private static boolean isPng(byte[] data) {
        if (data.length < PNG_SIGNATURE.length) {
            return false;
        }
        for (int i = 0; i < PNG_SIGNATURE.length; i++) {
            if (data[i] != PNG_SIGNATURE[i]) {
                return false;
            }
        }
        return true;
    }

    private static boolean isWebp(byte[] data) {
        return data.length >= 12
                && data[0] == 'R' && data[1] == 'I' && data[2] == 'F' && data[3] == 'F'
                && data[8] == 'W' && data[9] == 'E' && data[10] == 'B' && data[11] == 'P';
    }
}
