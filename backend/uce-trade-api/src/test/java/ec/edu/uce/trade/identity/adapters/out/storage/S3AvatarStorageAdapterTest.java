package ec.edu.uce.trade.identity.adapters.out.storage;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import ec.edu.uce.trade.identity.domain.StorageUnavailableException;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.DeleteObjectRequest;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;
import software.amazon.awssdk.services.s3.model.S3Exception;

class S3AvatarStorageAdapterTest {

    private static final UUID USER_ID = UUID.fromString("8f14e45f-ea9a-4b12-9c31-1029384756ab");

    @Test
    void storeUploadsUnderUserPrefixAndReturnsPublicUrl() {
        S3Client s3Client = mock(S3Client.class);
        S3AvatarStorageAdapter adapter = new S3AvatarStorageAdapter(
                "uce-media-qa",
                "https://media.ucetrade.edu.ec/",
                s3Client
        );

        String url = adapter.store(USER_ID, new byte[] {1, 2, 3}, "image/jpeg", "jpg");

        ArgumentCaptor<PutObjectRequest> requestCaptor = ArgumentCaptor.forClass(PutObjectRequest.class);
        verify(s3Client).putObject(requestCaptor.capture(), any(RequestBody.class));

        assertThat(requestCaptor.getValue().bucket()).isEqualTo("uce-media-qa");
        assertThat(requestCaptor.getValue().key()).startsWith("avatars/" + USER_ID + "/").endsWith(".jpg");
        assertThat(requestCaptor.getValue().contentType()).isEqualTo("image/jpeg");
        assertThat(url).isEqualTo("https://media.ucetrade.edu.ec/" + requestCaptor.getValue().key());
    }

    @Test
    void storeThrowsStorageUnavailableWhenBucketNotConfigured() {
        S3AvatarStorageAdapter adapter = new S3AvatarStorageAdapter("", "", mock(S3Client.class));

        assertThatThrownBy(() -> adapter.store(USER_ID, new byte[] {1}, "image/jpeg", "jpg"))
                .isInstanceOf(StorageUnavailableException.class);
    }

    @Test
    void storeMapsS3ErrorsToStorageUnavailable() {
        S3Client s3Client = mock(S3Client.class);
        when(s3Client.putObject(any(PutObjectRequest.class), any(RequestBody.class)))
                .thenThrow(S3Exception.builder().message("Access Denied").statusCode(403).build());

        S3AvatarStorageAdapter adapter = new S3AvatarStorageAdapter("uce-media-qa", "", s3Client);

        assertThatThrownBy(() -> adapter.store(USER_ID, new byte[] {1}, "image/jpeg", "jpg"))
                .isInstanceOf(StorageUnavailableException.class);
    }

    @Test
    void deleteRemovesOwnedObjectAndIgnoresExternalUrls() {
        S3Client s3Client = mock(S3Client.class);
        S3AvatarStorageAdapter adapter = new S3AvatarStorageAdapter(
                "uce-media-qa",
                "https://media.ucetrade.edu.ec",
                s3Client
        );

        adapter.delete("https://external.example.com/photo.png");
        verify(s3Client, never()).deleteObject(any(DeleteObjectRequest.class));

        adapter.delete("https://media.ucetrade.edu.ec/avatars/" + USER_ID + "/pic.jpg");
        ArgumentCaptor<DeleteObjectRequest> captor = ArgumentCaptor.forClass(DeleteObjectRequest.class);
        verify(s3Client).deleteObject(captor.capture());
        assertThat(captor.getValue().bucket()).isEqualTo("uce-media-qa");
        assertThat(captor.getValue().key()).isEqualTo("avatars/" + USER_ID + "/pic.jpg");
    }
}
