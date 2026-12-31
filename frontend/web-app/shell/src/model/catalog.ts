export interface CategoryItem {
    id: string;
    name: string;
    slug: string;
    iconUrl: string | null;
}

export interface FeaturedVentureItem {
    id: string;
    title: string;
    categoryName: string;
    price: number;
    averageRating: number | null;
    thumbnailUrl: string | null;
    status: string;
}

export interface CatalogHomeResponse {
    categories: CategoryItem[];
    featured: FeaturedVentureItem[];
}

export interface CatalogVenturesParams {
    page?: number;
    size?: number;
    categoryId?: string;
    q?: string;
}

export interface CatalogVenturesResponse {
    page: number;
    size: number;
    totalElements: number;
    totalPages: number;
    items: FeaturedVentureItem[];
}

export interface SearchSuggestionItem {
    id: string;
    title: string;
    categoryName: string;
    price: number;
}

export interface SearchSuggestResponse {
    query: string;
    suggestions: SearchSuggestionItem[];
}

export interface CategoriesResponse {
    items: CategoryItem[];
}
