package ec.edu.uce.trade.catalog.adapters.out.persistence;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import ec.edu.uce.trade.catalog.domain.CatalogPage;
import ec.edu.uce.trade.catalog.domain.CatalogVentureSummary;
import java.math.BigDecimal;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentMatchers;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.test.util.ReflectionTestUtils;

@ExtendWith(MockitoExtension.class)
class CatalogPersistenceAdapterTest {

    private static final UUID CATEGORY_ID = UUID.fromString("3c99a12b-44d1-4e8a-9123-abcdef123456");
    private static final UUID VENTURE_ID = UUID.fromString("8f14e45f-ea9a-4b12-9c31-1029384756ab");

    @Mock
    private CategoryJpaRepository categoryJpaRepository;

    @Mock
    private JdbcTemplate jdbcTemplate;

    @InjectMocks
    private CatalogPersistenceAdapter adapter;

    @Test
    void mapsCategoryEntitiesToDomain() {
        OffsetDateTime now = OffsetDateTime.parse("2026-12-29T12:00:00Z");
        CategoryJpaEntity entity = new CategoryJpaEntity();
        ReflectionTestUtils.setField(entity, "id", CATEGORY_ID);
        ReflectionTestUtils.setField(entity, "name", "Design");
        ReflectionTestUtils.setField(entity, "slug", "design");
        ReflectionTestUtils.setField(entity, "iconUrl", "https://cdn.example.com/design.svg");
        ReflectionTestUtils.setField(entity, "createdAt", now);
        ReflectionTestUtils.setField(entity, "updatedAt", now);
        when(categoryJpaRepository.findAllByOrderByNameAsc()).thenReturn(List.of(entity));

        assertThat(adapter.findAllCategoriesOrderedByName()).singleElement().satisfies(category -> {
            assertThat(category.id()).isEqualTo(CATEGORY_ID);
            assertThat(category.name()).isEqualTo("Design");
            assertThat(category.slug()).isEqualTo("design");
            assertThat(category.iconUrl()).isEqualTo("https://cdn.example.com/design.svg");
        });
        assertThat(entity.getCreatedAt()).isEqualTo(now);
        assertThat(entity.getUpdatedAt()).isEqualTo(now);
    }

    @Test
    void returnsTheRequestedPageOfApprovedVentures() throws SQLException {
        ResultSet row = ventureRow(new BigDecimal("4.50"));
        when(jdbcTemplate.queryForObject(anyString(), eq(Long.class))).thenReturn(45L);
        stubPage(row, 20, 40);

        CatalogPage page = adapter.findApprovedVentures(2, 20);

        assertThat(page.totalElements()).isEqualTo(45L);
        assertThat(page.totalPages()).isEqualTo(3);
        assertThat(page.page()).isEqualTo(2);
        assertThat(page.size()).isEqualTo(20);
        assertThat(page.items()).singleElement().satisfies(item -> {
            assertThat(item.id()).isEqualTo(VENTURE_ID);
            assertThat(item.title()).isEqualTo("Logo Pack");
            assertThat(item.categoryName()).isEqualTo("Design");
            assertThat(item.price()).isEqualByComparingTo("30.00");
            assertThat(item.averageRating()).isEqualTo(4.5);
            assertThat(item.thumbnailUrl()).isNull();
            assertThat(item.status()).isEqualTo("APPROVED");
        });
    }

    @Test
    void keepsTheRatingEmptyWhenTheVentureHasNoReviews() throws SQLException {
        ResultSet row = ventureRow(null);
        when(jdbcTemplate.queryForObject(anyString(), eq(Long.class))).thenReturn(1L);
        stubPage(row, 20, 0);

        CatalogPage page = adapter.findApprovedVentures(0, 20);

        assertThat(page.totalPages()).isEqualTo(1);
        assertThat(page.items().get(0).averageRating()).isNull();
    }

    @Test
    void returnsAnEmptyPageWhenThereAreNoApprovedVentures() {
        when(jdbcTemplate.queryForObject(anyString(), eq(Long.class))).thenReturn(null);

        CatalogPage page = adapter.findApprovedVentures(0, 20);

        assertThat(page.totalElements()).isZero();
        assertThat(page.totalPages()).isZero();
        assertThat(page.items()).isEmpty();
    }

    private ResultSet ventureRow(BigDecimal averageRating) throws SQLException {
        ResultSet row = mock(ResultSet.class);
        when(row.getObject("id", UUID.class)).thenReturn(VENTURE_ID);
        when(row.getString("title")).thenReturn("Logo Pack");
        when(row.getString("category_name")).thenReturn("Design");
        when(row.getBigDecimal("price")).thenReturn(new BigDecimal("30.00"));
        when(row.getBigDecimal("average_rating")).thenReturn(averageRating);
        when(row.getString("status")).thenReturn("APPROVED");
        return row;
    }

    private void stubPage(ResultSet row, int limit, int offset) {
        when(jdbcTemplate.query(
                anyString(),
                ArgumentMatchers.<RowMapper<CatalogVentureSummary>>any(),
                eq(limit),
                eq(offset)
        )).thenAnswer(invocation -> {
            RowMapper<CatalogVentureSummary> mapper = invocation.getArgument(1);
            return List.of(mapper.mapRow(row, 0));
        });
    }
}
