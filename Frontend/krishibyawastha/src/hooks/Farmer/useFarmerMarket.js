import { useQuery } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { getFarmerMarketPricesService } from "../../services/Farmer/farmerMarketService";

export const useFarmerMarketPrices = ({
    cropName = "",
    region = "",
    page = 1,
    limit = 50,
    enabled = true, // ✅ add this
} = {}) => {
    const query = useQuery({
        queryKey: ["farmerMarketPrices", { cropName, region, page, limit }],
        queryFn: () =>
            getFarmerMarketPricesService({
                cropName: cropName?.trim() ? cropName : undefined, // ✅ if empty => fetch all
                region: region?.trim() ? region : undefined,
                page,
                limit,
            }),
        enabled, // ✅ allow fetching even if cropName empty
        keepPreviousData: true,
        onError: (error) => {
            toast.error(error?.message || "Failed to fetch market prices");
        },
    });

    const prices = query.data?.data || [];
    const currentPage = query.data?.currentPage || 1;
    const totalPages = query.data?.totalPages || 1;
    const totalItems = query.data?.totalItems || 0;

    return { ...query, prices, currentPage, totalPages, totalItems };
};