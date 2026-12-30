package ec.edu.uce.trade.catalog.adapters.out.persistence;

import static org.assertj.core.api.Assertions.assertThat;

import ec.edu.uce.trade.catalog.domain.CatalogPage;
import ec.edu.uce.trade.catalog.domain.CatalogVentureSummary;
import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;
import org.testcontainers.containers.PostgreSQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

// Runs the catalog query against a real PostgreSQL database (UT-28, US-07: AC1 and AC2).
@SpringBootTest(properties = {
        "spring.flyway.enabled=true",
        "spring.jpa.hibernate.ddl-auto=validate"
})
@ActiveProfiles("test")
@Testcontainers
class CatalogPersistenceIntegrationTest {

    private static final UUID STUDENT_ID = UUID.fromString("8f14e45f-ea9a-4b12-9c31-1029384756ab");
    private static final UUID DESIGN_ID = UUID.fromString("3c99a12b-44d1-4e8a-9123-abcdef123456");

    @Container
    @ServiceConnection
    static PostgreSQLContainer<?> postgres = new PostgreSQLContainer<>("postgres:16");

    @Autowired
    private CatalogPersistenceAdapter adapter;

    @Autowired
    private JdbcTemplate jdbcTemplate;

    @BeforeEach
    void setUp() {
        jdbcTemplate.update("DELETE FROM ventures");
        jdbcTemplate.update("DELETE FROM users");
        jdbcTemplate.update("""
                INSERT INTO users (id, keycloak_id, full_name, email, account_type, role, created_at)
                VALUES (?, 'catalog-it-student', 'Catalog Student', 'catalog-it@uce.edu.ec',
                        'STUDENT', 'UCE_STUDENT', NOW())
                """, STUDENT_ID);

        insertVenture("Older approved", "APPROVED", "2026-12-01T10:00:00Z", false);
        insertVenture("Newer approved", "APPROVED", "2026-12-02T10:00:00Z", false);
        insertVenture("Pending", "PENDING", "2026-12-03T10:00:00Z", false);
        insertVenture("Rejected", "REJECTED", "2026-12-04T10:00:00Z", false);
        insertVenture("Deleted approved", "APPROVED", "2026-12-05T10:00:00Z", true);
    }

    @Test
    void returnsOnlyApprovedAndNotDeletedVenturesNewestFirst() {
        CatalogPage page = adapter.findApprovedVentures(0, 20);

        assertThat(page.items())
                .extracting(CatalogVentureSummary::title)
                .containsExactly("Newer approved", "Older approved");
        assertThat(page.items().get(0).categoryName()).isEqualTo("Design");
        assertThat(page.totalElements()).isEqualTo(2);
        assertThat(page.totalPages()).isEqualTo(1);
    }

    @Test
    void splitsTheVenturesIntoPagesWithoutRepeatingThem() {
        CatalogPage first = adapter.findApprovedVentures(0, 1);
        CatalogPage second = adapter.findApprovedVentures(1, 1);

        assertThat(first.items()).extracting(CatalogVentureSummary::title).containsExactly("Newer approved");
        assertThat(second.items()).extracting(CatalogVentureSummary::title).containsExactly("Older approved");
        assertThat(first.totalPages()).isEqualTo(2);
    }

    @Test
    void returnsTheSixCategoriesOrderedByName() {
        assertThat(adapter.findAllCategoriesOrderedByName())
                .hasSize(6)
                .first()
                .satisfies(category -> assertThat(category.name()).isEqualTo("Academic Tutoring"));
    }

    @Test
    void ordersTheFeaturedVenturesBySalesAndRating() {
        insertVenture("Top rated", "APPROVED", "2026-11-30T10:00:00Z", false);
        setSalesAndRating("Top rated", 10, "4.8");
        setSalesAndRating("Older approved", 10, "4.0");
        setSalesAndRating("Newer approved", 3, "5.0");
        setSalesAndRating("Pending", 99, "5.0");

        assertThat(adapter.findFeatured(8))
                .extracting(CatalogVentureSummary::title)
                .containsExactly("Top rated", "Older approved", "Newer approved");
        assertThat(adapter.findFeatured(2)).hasSize(2);
    }

    private void setSalesAndRating(String title, int sales, String rating) {
        jdbcTemplate.update("UPDATE ventures SET total_sales = ?, average_rating = ? WHERE title = ?",
                sales, new BigDecimal(rating), title);
    }
    private void insertVenture(String title, String status, String createdAt, boolean deleted) {
        OffsetDateTime created = OffsetDateTime.parse(createdAt);
        jdbcTemplate.update("""
                INSERT INTO ventures (id, student_id, category_id, title, description, price,
                                      applied_commission_pct, estimated_net_earnings, status,
                                      created_at, deleted_at, record_status)
                VALUES (?, ?, ?, ?, 'Integration test venture', ?, ?, ?, ?, ?, ?, ?)
                """,
                UUID.randomUUID(), STUDENT_ID, DESIGN_ID, title,
                new BigDecimal("30.00"), new BigDecimal("10.00"), new BigDecimal("27.00"), status,
                created, deleted ? created.plusDays(1) : null, deleted ? "DELETED" : "ACTIVE");
    }
}