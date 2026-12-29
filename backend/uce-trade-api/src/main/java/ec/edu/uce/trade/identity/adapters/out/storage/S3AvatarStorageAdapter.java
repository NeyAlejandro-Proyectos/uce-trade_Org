package ec.edu.uce.trade.identity.adapters.out.storage;

import ec.edu.uce.trade.identity.application.AvatarStoragePort;
import ec.edu.uce.trade.identity.domain.StorageUnavailableException;
import java.util.UUID;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import software.amazon.awssdk.core.exception.SdkException;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.DeleteObjectRequest;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;

/**
 * Stores user avatar images in AWS S3 using the default credentials chain
 * (EC2 instance role on QA/PROD, US-28 / UT-122 / UT-151).
 */
@Component
public class S3AvatarStorageAdapter implements AvatarStoragePort {

    private static final Logger log = LoggerFactory.getLogger(S3AvatarStorageAdapter.class);
    private static final String AVATAR_PREFIX = "avatars/";

    private final String bucket;
    private final String publicBaseUrl;
    private final S3Client providedClient;
    private volatile S3Client lazyClient;

    @Autowired
    public S3AvatarStorageAdapter(
            @Value("${ucetrade.media.s3-bucket:}") String bucket,
            @Value("${ucetrade.media.public-base-url:}") String publicBaseUrl
    ) {
        this(bucket, publicBaseUrl, null);
    }

    S3AvatarStorageAdapter(String bucket, String publicBaseUrl, S3Client s3Client) {
        this.bucket = normalize(bucket);
        this.publicBaseUrl = stripTrailingSlash(normalize(publicBaseUrl));
        this.providedClient = s3Client;
    }

    @Override
    public String store(UUID userId, byte[] bytes, String contentType, String extension) {
        requireBucketConfigured();
        String key = AVATAR_PREFIX + userId + "/" + UUID.randomUUID() + "." + extension;

        try {
            PutObjectRequest request = PutObjectRequest.builder()
                    .bucket(bucket)
                    .key(key)
                    .contentType(contentType)
                    .build();
            client().putObject(request, RequestBody.fromBytes(bytes));
        } catch (SdkException ex) {
            log.error("Failed to upload avatar object {} to bucket {}", key, bucket, ex);
            throw new StorageUnavailableException("Photo storage is temporarily unavailable. Please try again later.", ex);
        }

        return resolvePublicBaseUrl() + "/" + key;
    }

    @Override
    public void delete(String avatarUrl) {
        if (bucket.isEmpty() || avatarUrl == null || avatarUrl.isBlank()) {
            return;
        }

        String prefix = resolvePublicBaseUrl() + "/";
        if (!avatarUrl.startsWith(prefix)) {
            // Externally pasted https:// URL — not owned by our S3 bucket.
            return;
        }

        String key = avatarUrl.substring(prefix.length());
        if (!key.startsWith(AVATAR_PREFIX)) {
            return;
        }

        try {
            DeleteObjectRequest request = DeleteObjectRequest.builder()
                    .bucket(bucket)
                    .key(key)
                    .build();
            client().deleteObject(request);
        } catch (SdkException ex) {
            log.warn("Failed to delete previous avatar object {} from bucket {}", key, bucket, ex);
        }
    }

    private void requireBucketConfigured() {
        if (bucket.isEmpty()) {
            throw new StorageUnavailableException("Photo storage is not configured on this environment.");
        }
    }

    private String resolvePublicBaseUrl() {
        if (!publicBaseUrl.isEmpty()) {
            return publicBaseUrl;
        }
        return "https://" + bucket + ".s3.amazonaws.com";
    }

    private S3Client client() {
        if (providedClient != null) {
            return providedClient;
        }
        S3Client existing = lazyClient;
        if (existing == null) {
            synchronized (this) {
                existing = lazyClient;
                if (existing == null) {
                    existing = S3Client.create();
                    lazyClient = existing;
                }
            }
        }
        return existing;
    }

    private static String normalize(String value) {
        return value == null ? "" : value.trim();
    }

    private static String stripTrailingSlash(String value) {
        String result = value;
        while (result.endsWith("/")) {
            result = result.substring(0, result.length() - 1);
        }
        return result;
    }
}
