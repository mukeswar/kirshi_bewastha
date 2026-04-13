// src/services/Farmer/ordersService.js
import {
    getFarmerOrdersApi,
    getFarmerOrdersDashboardApi,
    getFarmerOrderDetailApi,
    acceptFarmerOrderApi,
    rejectFarmerOrderApi,
    counterBargainFarmerOrderApi,
    markProcessingFarmerOrderApi,
    markDeliveredFarmerOrderApi,
    cancelFarmerOrderApi,
} from "../../api/Farmer/farmerOrderApi";

const fallback = (msg) => ({ success: false, message: msg });

export const getFarmerOrdersService = async (params) => {
    try {
        const res = await getFarmerOrdersApi(params);
        return res.data;
    } catch (err) {
        throw err.response?.data || fallback("Failed to fetch orders");
    }
};

export const getFarmerOrdersDashboardService = async () => {
    try {
        const res = await getFarmerOrdersDashboardApi();
        return res.data;
    } catch (err) {
        throw err.response?.data || fallback("Failed to fetch dashboard stats");
    }
};

export const getFarmerOrderDetailService = async (id) => {
    try {
        const res = await getFarmerOrderDetailApi(id);
        return res.data;
    } catch (err) {
        throw err.response?.data || fallback("Failed to fetch order detail");
    }
};

export const acceptFarmerOrderService = async (id) => {
    try {
        const res = await acceptFarmerOrderApi(id);
        return res.data;
    } catch (err) {
        throw err.response?.data || fallback("Failed to accept order");
    }
};

export const rejectFarmerOrderService = async ({ id, reason }) => {
    try {
        const res = await rejectFarmerOrderApi(id, { reason });
        return res.data;
    } catch (err) {
        throw err.response?.data || fallback("Failed to reject order");
    }
};

export const counterBargainFarmerOrderService = async ({
    id,
    pricePerUnit,
    message,
}) => {
    try {
        const res = await counterBargainFarmerOrderApi(id, { pricePerUnit, message });
        return res.data;
    } catch (err) {
        throw err.response?.data || fallback("Failed to send counter offer");
    }
};

export const markProcessingFarmerOrderService = async (id) => {
    try {
        const res = await markProcessingFarmerOrderApi(id);
        return res.data;
    } catch (err) {
        throw err.response?.data || fallback("Failed to mark as processing");
    }
};

export const markDeliveredFarmerOrderService = async (id) => {
    try {
        const res = await markDeliveredFarmerOrderApi(id);
        return res.data;
    } catch (err) {
        throw err.response?.data || fallback("Failed to mark as delivered");
    }
};

export const cancelFarmerOrderService = async ({ id, message }) => {
    try {
        const res = await cancelFarmerOrderApi(id, { message });
        return res.data;
    } catch (err) {
        throw err.response?.data || fallback("Failed to cancel order");
    }
};
