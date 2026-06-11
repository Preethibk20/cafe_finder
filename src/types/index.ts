export interface Review {
    id: string;
    author: string;
    profilePhotoUrl?: string;
    rating: number;
    comment: string;
    date: string;
    isCustom?: boolean;
}

export interface MenuItem {
    name: string;
    price: string;
    category?: string;
}

export interface Cafe {
    id: string;
    name: string;
    rating: number;
    reviewCount: number;
    address: string;
    imageUrl: string;
    priceLevel: number; // 0 to 4 (Google Places pricing)
    tags: string[];
    isOpen: boolean;
    description?: string;
    coordinates: {
        lat: number;
        lng: number;
    };
    phone?: string;
    website?: string;
    hours?: string[];
    reviews?: Review[];
    menu?: MenuItem[];
    vibeMatch?: number;
}

export interface SearchParams {
    query?: string;
    location?: string;
}

declare global {
    interface Window {
        google: any;
    }
}
