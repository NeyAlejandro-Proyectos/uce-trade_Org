import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router';
import { CATALOG_PAGE_SIZE, getCatalogVentures } from '../api/catalogVenturesApi';

const TWO_MINUTES = 2 * 60 * 1000;

// Explorer ViewModel (UT-197, US-07). The page number lives in the URL and starts at 1.
export function useCatalog() {
    const [searchParams, setSearchParams] = useSearchParams();
    const requestedPage = Number(searchParams.get('page') ?? '1');
    const page = Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;

    const query = useQuery({
        queryKey: ['catalog', 'ventures', { page, size: CATALOG_PAGE_SIZE }],
        queryFn: ({ signal }) => getCatalogVentures(page - 1, signal),
        staleTime: TWO_MINUTES,
        retry: 1,
    });

    return {
        page,
        ventures: query.data?.items ?? [],
        totalElements: query.data?.totalElements ?? 0,
        totalPages: query.data?.totalPages ?? 0,
        isLoading: query.isLoading,
        isError: query.isError,
        isFetching: query.isFetching,
        retry: () => void query.refetch(),
        goToPage: (nextPage: number) => {
            void setSearchParams(nextPage > 1 ? { page: String(nextPage) } : {});
            window.scrollTo({ top: 0 });
        },
    };
}