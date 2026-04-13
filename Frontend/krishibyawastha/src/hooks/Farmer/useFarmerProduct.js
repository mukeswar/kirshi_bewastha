// src/hooks/Farmer/useFarmerProducts.js
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import {
    getFarmerProductsService,
    getFarmerProductService,
    createFarmerProductService,
    updateFarmerProductService,
    deleteFarmerProductService,
} from "../../services/Farmer/farmerProductService";

/**
 * 🔄 Get all farmer products (with pagination + search + status filter)
 *
 * usage:
 * const {
 *   products,
 *   currentPage,
 *   totalPages,
 *   totalItems,
 *   isLoading,
 *   isError,
 *   ...query
 * } = useFarmerProducts({ page, limit, search, status });
 */
export const useFarmerProducts = ({
    page = 1,
    limit = 10,
    search = "",
    status = "",
} = {}) => {
    const query = useQuery({
        queryKey: ["farmerProducts", { page, limit, search, status }],
        queryFn: () =>
            getFarmerProductsService({
                page,
                limit,
                search: search || undefined,
                status: status || undefined,
            }),
        keepPreviousData: true,
        onError: (error) => {
            error?.message || "Failed to fetch products";
        },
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
 * 🔍 Get single farmer product by id
 *
 * usage:
 * const { product, isLoading, isError } = useFarmerProduct(productId);
 */
export const useFarmerProduct = (id, { enabled = true } = {}) => {
    const query = useQuery({
        queryKey: ["farmerProduct", id],
        queryFn: () => getFarmerProductService(id),
        enabled: !!id && enabled,
        onError: (error) => {
            error?.message || "Failed to fetch product details";
        },
    });

    const product = query.data?.data || null;

    return {
        ...query,
        product,
    };
};

/**
 * ➕ Create product (multipart)
 *
 * usage:
 * const { mutate: createProduct, isLoading } = useCreateFarmerProduct();
 * const formData = new FormData();
 * // append fields + up to 5 images as `images`
 * createProduct(formData);
 */
export const useCreateFarmerProduct = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationKey: ["create-farmer-product"],
        mutationFn: createFarmerProductService, // receives FormData
        onSuccess: (res) => {
            toast.success(res?.message || "Product submitted for approval");
            queryClient.invalidateQueries(["farmerProducts"]);
        },
        onError: (error) => {
            error?.message || "Failed to create product"
        },
    });
};

/**
 * ✏️ Update product (multipart)
 *
 * usage:
 * const { mutate: updateProduct, isLoading } = useUpdateFarmerProduct();
 * const formData = new FormData();
 * updateProduct({ id, formData });
 */
export const useUpdateFarmerProduct = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationKey: ["update-farmer-product"],
        mutationFn: ({ id, formData }) =>
            updateFarmerProductService({ id, formData }),
        onSuccess: (res) => {
            toast.success(
                res?.message || "Product updated and sent for re-approval"
            );
            queryClient.invalidateQueries(["farmerProducts"]);
            if (res?.data?._id) {
                queryClient.invalidateQueries(["farmerProduct", res.data._id]);
            }
        },
        onError: (error) => {
            error?.message || "Failed to update product";
        },
    });
};

/**
 * 🗑 Delete product
 *
 * usage:
 * const { mutate: deleteProduct, isLoading } = useDeleteFarmerProduct();
 * deleteProduct(productId);
 */
export const useDeleteFarmerProduct = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationKey: ["delete-farmer-product"],
        mutationFn: deleteFarmerProductService,
        onSuccess: (res) => {
            toast.success(res?.message || "Product deleted successfully");
            queryClient.invalidateQueries(["farmerProducts"]);
        },
        onError: (error) => {
            error?.message || "Failed to delete product"
        },
    });
};
