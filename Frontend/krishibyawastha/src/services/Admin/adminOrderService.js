// src/services/Admin/adminOrdersService.js
import { getAdminOrdersApi, getAdminOrderByIdApi } from "../../api/Admin/adminOrderApi";

const fallbackErr = (err, message) =>
    err?.response?.data || err?.data || { success: false, message: message || "Something went wrong" };

export const adminOrdersService = {
    async getAll(params) {
        try {
            const res = await getAdminOrdersApi(params);
            return res.data;
        } catch (err) {
            throw fallbackErr(err, "Failed to load orders");
        }
    },

    async getById(id) {
        try {
            const res = await getAdminOrderByIdApi(id);
            return res.data;
        } catch (err) {
            throw fallbackErr(err, "Failed to load order details");
        }
    },
};
