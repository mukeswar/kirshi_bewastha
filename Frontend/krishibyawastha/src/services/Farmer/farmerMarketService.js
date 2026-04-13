// src/services/Farmer/marketPriceService.js
import { getFarmerMarketPricesApi } from "../../api/Farmer/farmerMarketApi";

export const getFarmerMarketPricesService = async ({
    cropName,
    region,
    page = 1,
    limit = 50, // enough for dropdown suggestions
} = {}) => {
    try {
        const params = {
            page,
            limit,
        };

        if (cropName) params.cropName = cropName;
        if (region) params.region = region;

        const res = await getFarmerMarketPricesApi(params);
        // backend: { success, currentPage, totalPages, totalItems, data: [...] }
        return res.data;
    } catch (err) {
        throw err.response?.data || { message: "Failed to fetch market prices" };
    }
};
