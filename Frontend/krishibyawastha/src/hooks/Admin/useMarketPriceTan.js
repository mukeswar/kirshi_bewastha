// src/hooks/Admin/useMarketPriceTan.js
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import {
    getMarketPricesService,
    addMarketPriceService,
    updateMarketPriceService,
    deleteMarketPriceService,
} from "../../services/Admin/marketPriceService";

/**
 * 🔄 Fetch admin market prices (with filters + pagination)
 *
 * usage:
 * const {
 *   data,
 *   prices,
 *   currentPage,
 *   totalPages,
 *   totalItems,
 *   isLoading,
 *   isError,
 * } = useAdminMarketPrices({ page, limit, cropName, region });
 */
export const useAdminMarketPrices = ({
    page = 1,
    limit = 10,
    cropName = "",
    region = "",
} = {}) => {
    const queryClient = useQueryClient();

    const query = useQuery({
        queryKey: [
            "adminMarketPrices",
            { page, limit, cropName, region },
        ],
        queryFn: () =>
            getMarketPricesService({
                page,
                limit,
                cropName: cropName || undefined,
                region: region || undefined,
            }),
        onError: (error) => {
            error?.message || "Failed to fetch market prices";
        },
        keepPreviousData: true,
    });

    const prices = query.data?.data || [];
    const currentPage = query.data?.currentPage || 1;
    const totalPages = query.data?.totalPages || 1;
    const totalItems = query.data?.totalItems || 0;

    return {
        ...query,
        prices,
        currentPage,
        totalPages,
        totalItems,
    };
};

// ➕ Create market price
// usage: const { mutate: addPrice } = useAddMarketPrice();
// addPrice(formData)
export const useAddMarketPrice = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationKey: ["add-market-price"],
        mutationFn: addMarketPriceService,
        onSuccess: (res) => {
            toast.success(res?.message || "Market price added successfully");
            queryClient.invalidateQueries(["adminMarketPrices"]);
        },
        onError: (error) => {
            error?.message || "Failed to add market price";
        },
    });
};

// ✏️ Update market price
// usage: updatePrice({ id, data })
export const useUpdateMarketPrice = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationKey: ["update-market-price"],
        mutationFn: ({ id, data }) => updateMarketPriceService({ id, data }),
        onSuccess: (res) => {
            toast.success(res?.message || "Market price updated");
            queryClient.invalidateQueries(["adminMarketPrices"]);
        },
        onError: (error) => {
            error?.message || "Failed to update market price";
        },
    });
};

// 🗑 Delete market price
// usage: deletePrice(id)
export const useDeleteMarketPrice = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationKey: ["delete-market-price"],
        mutationFn: deleteMarketPriceService,
        onSuccess: (res) => {
            toast.success(res?.message || "Market price deleted");
            queryClient.invalidateQueries(["adminMarketPrices"]);
        },
        onError: (error) => {
            toast.error(error?.message || "Failed to delete market price");
        },
    });
};
