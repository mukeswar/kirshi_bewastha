// src/hooks/Product/useProductsTan.js
import { useQuery } from "@tanstack/react-query";
import {
    getProductsService,
    getLatestProductsService,
    getProductByIdService,
} from "../services/globalProductService";

/**
 * ✅ Public Products (paginated + search)
 */
export const useProducts = ({
    page = 1,
    limit = 10,
    search = "",
    district = "",
    municipality = "",
} = {}) => {
    const query = useQuery({
        queryKey: ["products", { page, limit, search, district, municipality }],
        queryFn: () =>
            getProductsService({
                page,
                limit,
                search: search || undefined,
                district: district || undefined,
                municipality: municipality || undefined,
            }),
        keepPreviousData: true,
    });

    const products = query.data?.data || [];
    const currentPage = query.data?.currentPage || 1;
    const totalPages = query.data?.totalPages || 1;
    const totalItems = query.data?.totalItems || 0;

    return {
        ...query,
        products,
        currentPage,
        totalPages,
        totalItems,
    };
};

/**
 * ✅ Latest Products (landing page)
 */
export const useLatestProducts = () => {
    const query = useQuery({
        queryKey: ["latestProducts"],
        queryFn: getLatestProductsService,
    });

    return {
        ...query,
        products: query.data?.data || [],
    };
};

export const useProductById = (id, options = {}) => {
    const query = useQuery({
        queryKey: ["product", id],
        queryFn: () => getProductByIdService(id),
        enabled: !!id,
        ...options,
    });

    // backend shape: { success, data }
    const product = query.data?.data || null;

    return {
        ...query,
        product,
    };
};
