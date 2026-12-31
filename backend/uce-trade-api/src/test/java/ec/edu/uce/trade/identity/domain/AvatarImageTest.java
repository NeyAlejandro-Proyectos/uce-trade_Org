package ec.edu.uce.trade.identity.domain;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import org.junit.jupiter.api.Test;

class AvatarImageTest {

    @Test
    void detectsJpegPngAndWebpFromMagicBytes() {
        byte[] jpeg = new byte[] {(byte) 0xFF, (byte) 0xD8, (byte) 0xFF, (byte) 0xE0, 0x00};
        byte[] png = new byte[] {(byte) 0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 0x00};
        byte[] webp = new byte[] {'R', 'I', 'F', 'F', 0x00, 0x00, 0x00, 0x00, 'W', 'E', 'B', 'P', 0x00};

        AvatarImage jpegImg = AvatarImage.validate(jpeg);
        assertThat(jpegImg.contentType()).isEqualTo("image/jpeg");
        assertThat(jpegImg.extension()).isEqualTo("jpg");

        AvatarImage pngImg = AvatarImage.validate(png);
        assertThat(pngImg.contentType()).isEqualTo("image/png");
        assertThat(pngImg.extension()).isEqualTo("png");

        AvatarImage webpImg = AvatarImage.validate(webp);
        assertThat(webpImg.contentType()).isEqualTo("image/webp");
        assertThat(webpImg.extension()).isEqualTo("webp");
    }

    @Test
    void rejectsDisguisedPdfAndEmptyBytes() {
        byte[] pdf = new byte[] {'%', 'P', 'D', 'F', '-', '1', '.', '7'};

        assertThatThrownBy(() -> AvatarImage.validate(pdf))
                .isInstanceOf(IdentityValidationException.class)
                .hasMessage(AvatarImage.INVALID_TYPE_MESSAGE);

        assertThatThrownBy(() -> AvatarImage.validate(new byte[0]))
                .isInstanceOf(IdentityValidationException.class);
    }

    @Test
    void rejectsImagesLargerThanTwoMegabytes() {
        byte[] oversized = new byte[AvatarImage.MAX_AVATAR_BYTES + 1];
        oversized[0] = (byte) 0xFF;
        oversized[1] = (byte) 0xD8;
        oversized[2] = (byte) 0xFF;

        assertThatThrownBy(() -> AvatarImage.validate(oversized))
                .isInstanceOf(IdentityValidationException.class)
                .hasMessage(AvatarImage.TOO_LARGE_MESSAGE);
    }

    @Test
    void comparesImagesByTheirContent() {
        byte[] jpeg = new byte[] {(byte) 0xFF, (byte) 0xD8, (byte) 0xFF, 0x01};
        byte[] otherJpeg = new byte[] {(byte) 0xFF, (byte) 0xD8, (byte) 0xFF, 0x02};

        AvatarImage image = AvatarImage.validate(jpeg);
        AvatarImage sameImage = AvatarImage.validate(jpeg.clone());

        assertThat(image)
                .isEqualTo(sameImage)
                .hasSameHashCodeAs(sameImage)
                .isNotEqualTo(AvatarImage.validate(otherJpeg))
                .hasToString("AvatarImage[size=4, contentType=image/jpeg, extension=jpg]");
    }

    @Test
    void imagesWithDifferentTypeAreNotEqual() {
        byte[] jpeg = new byte[] {(byte) 0xFF, (byte) 0xD8, (byte) 0xFF, 0x01};
        AvatarImage image = AvatarImage.validate(jpeg);
        Object anotherObject = "photo";

        assertThat(image)
                .isNotEqualTo(new AvatarImage(jpeg, "image/png", "jpg"))
                .isNotEqualTo(new AvatarImage(jpeg, "image/jpeg", "png"))
                .isNotEqualTo(anotherObject);
    }
}
