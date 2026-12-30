package ec.edu.uce.trade.catalog.adapters.out.persistence;

import ec.edu.uce.trade.catalog.application.CatalogQueryPort;
import ec.edu.uce.trade.catalog.domain.CatalogPage;
import ec.edu.uce.trade.catalog.domain.CatalogVentureSummary;
import ec.edu.uce.trade.catalog.domain.Category;
import java.math.BigDecimal;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.List;
import java.util.UUID;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

@Component
public class CatalogPersistenceAdapter implements CatalogQueryPort {

    private static final String COUNT_APPROVED_VENTURES_SQL = """
            SELECT COUNT(*)
            FROM ventures v
            WHERE v.status = 'APPROVED'
              AND v.record_status = 'ACTIVE'
            """;

    private static final String SELECT_APPROVED_VENTURES_SQL = """
            SELECT v.id,
                   v.title,
                   c.name AS category_name,
                   v.price,
                   v.average_rating,
                   v.status
            FROM ventures v
            JOIN categories c ON c.id = v.category_id
            WHERE v.status = 'APPROVED'
              AND v.record_status = 'ACTIVE'
            ORDER BY v.created_at DESC, v.id DESC
            LIMIT ? OFFSET ?
            """;
    // Best sellers first, then the best rated (unrated ones last), then the newest (US-06).
    private static final String SELECT_FEATURED_VENTURES_SQL = """
            SELECT v.id,
                   v.title,
                   c.name AS category_name,
                   v.price,
                   v.average_rating,
                   v.status
            FROM ventures v
            JOIN categories c ON c.id = v.category_id
            WHERE v.status = 'APPROVED'
              AND v.record_status = 'ACTIVE'
            ORDER BY COALESCE(v.total_sales, 0) DESC, v.average_rating DESC NULLS LAST, v.created_at DESC, v.id
            LIMIT ?
            """;
    private final CategoryJpaRepository categoryJpaRepository;
    private final JdbcTemplate jdbcTemplate;

    public CatalogPersistenceAdapter(
            CategoryJpaRepository categoryJpaRepository,
            JdbcTemplate jdbcTemplate
    ) {
        this.categoryJpaRepository = categoryJpaRepository;
        this.jdbcTemplate = jdbcTemplate;
    }

    @Override
    public List<Category> findAllCategoriesOrderedByName() {
        return categoryJpaRepository.findAllByOrderByNameAsc().stream()
                .map(entity -> new Category(
                        entity.getId(),
                        entity.getName(),
                        entity.getSlug(),
                        entity.getIconUrl()
                ))
                .toList();
    }

    @Override
    public CatalogPage findApprovedVentures(int page, int size) {
        Long totalObj = jdbcTemplate.queryForObject(COUNT_APPROVED_VENTURES_SQL, Long.class);
        long totalElements = totalObj == null ? 0L : totalObj;
        int totalPages = totalElements == 0 ? 0 : (int) Math.ceil((double) totalElements / size);
        int offset = page * size;

        List<CatalogVentureSummary> items = jdbcTemplate.query(
                SELECT_APPROVED_VENTURES_SQL,
                (rs, rowNum) -> mapSummary(rs),
                size,
                offset
        );

        return new CatalogPage(items, totalElements, totalPages, page, size);
    }
    @Override
    public List<CatalogVentureSummary> findFeatured(int limit) {
        return jdbcTemplate.query(
                SELECT_FEATURED_VENTURES_SQL,
                (rs, rowNum) -> mapSummary(rs),
                limit
        );
    }
    private CatalogVentureSummary mapSummary(ResultSet rs) throws SQLException {
        UUID id = rs.getObject("id", UUID.class);
        String title = rs.getString("title");
        String categoryName = rs.getString("category_name");
        BigDecimal price = rs.getBigDecimal("price");
        BigDecimal ratingDecimal = rs.getBigDecimal("average_rating");
        Double averageRating = ratingDecimal == null ? null : ratingDecimal.doubleValue();
        String status = rs.getString("status");

        return new CatalogVentureSummary(
                id,
                title,
                categoryName,
                price,
                averageRating,
                null,
                status
        );
    }
}
