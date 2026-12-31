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
