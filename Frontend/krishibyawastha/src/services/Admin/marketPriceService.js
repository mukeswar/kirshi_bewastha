// src/services/Admin/marketPriceService.js
import {
    getMarketPricesApi,
    addMarketPriceApi,
    updateMarketPriceApi,
    deleteMarketPriceApi,
} from "../../api/Admin/marketpriceApi";

// 🔄 GET all market prices (with filters + pagination)
export const getMarketPricesService = async (params) => {
    try {
        const res = await getMarketPricesApi(params);
        // backend returns: { success, currentPage, totalPages, totalItems, data }
        return res.data;
    } catch (err) {
        throw err.response?.data || { message: "Failed to fetch market prices" };
    }
};

// ➕ CREATE market price
export const addMarketPriceService = async (data) => {
    try {
        const res = await addMarketPriceApi(data);
        // { success, message, data }
        return res.data;
    } catch (err) {
        throw err.response?.data || { message: "Failed to add market price" };
    }
};

// ✏️ UPDATE market price
// param: { id, data }
export const updateMarketPriceService = async ({ id, data }) => {
    try {
        const res = await updateMarketPriceApi({ id, data });
        // { success, message, data }
        return res.data;
    } catch (err) {
        throw err.response?.data || { message: "Failed to update market price" };
    }
};

// 🗑 DELETE market price
export const deleteMarketPriceService = async (id) => {
    try {
        const res = await deleteMarketPriceApi(id);
        // { success, message }
        return res.data;
    } catch (err) {
        throw err.response?.data || { message: "Failed to delete market price" };
    }
};
