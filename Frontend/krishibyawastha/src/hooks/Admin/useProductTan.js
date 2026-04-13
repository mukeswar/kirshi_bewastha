// src/hooks/Admin/useAdminProductsTan.js
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import {
    getAdminProductsService,
    approveAdminProductService,
    rejectAdminProductService,
    getAdminProductByIdService
} from "../../services/Admin/productService";

/**
 * 🔄 Fetch admin products (with filters + pagination)
 *
 * usage:
 * const {
 *   data,
 *   products,
 *   currentPage,
 *   totalPages,
 *   totalItems,
 *   isLoading,
 *   isError,
 * } = useAdminProducts({ page, limit, status, search });
 */
export const useAdminProducts = ({
    page = 1,
    limit = 10,
    status = "",
    search = "",
} = {}) => {
    const query = useQuery({
        queryKey: ["adminProducts", { page, limit, status, search }],
        queryFn: () =>
            getAdminProductsService({
                page,
                limit,
                status: status || undefined,
                search: search || undefined,
            }),
        onError: (error) => {
            error?.message || "Failed to fetch products";
        },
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
 * ✅ Approve product
 * usage:
 * const { mutate: approveProduct, isPending } = useApproveAdminProduct();
 * approveProduct(productId)
 */
export const useApproveAdminProduct = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationKey: ["approve-admin-product"],
        mutationFn: approveAdminProductService,
        onSuccess: (res) => {
            toast.success(res?.message || "Product approved successfully");
            queryClient.invalidateQueries(["adminProducts"]);
        },
        onError: (error) => {
            toast.error(error?.message || "Failed to approve product");
        },
    });
};

/**
 * ❌ Reject product
 * usage:
 * const { mutate: rejectProduct, isPending } = useRejectAdminProduct();
 * rejectProduct({ id: productId, reason: "Not valid" })
 */
export const useRejectAdminProduct = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationKey: ["reject-admin-product"],
        mutationFn: rejectAdminProductService, // expects { id, reason }
        onSuccess: (res) => {
            toast.success(res?.message || "Product rejected");
            queryClient.invalidateQueries(["adminProducts"]);
        },
        onError: (error) => {
            toast.error(error?.message || "Failed to reject product");
        },
    });
};

/**
 * 🔍 Fetch single product (admin)
 *
 * usage:
 * const { product, isLoading, isError } = useAdminProduct(productId)
 */
export const useAdminProduct = (productId) => {
    const query = useQuery({
        queryKey: ["adminProduct", productId],
        queryFn: () => getAdminProductByIdService(productId),
        enabled: !!productId, // ⛔ don't fire without id
        onError: (error) => {
            error?.message || "Failed to fetch product";
        },
    });

    return {
        ...query,
        product: query.data?.data || null,
    };
};