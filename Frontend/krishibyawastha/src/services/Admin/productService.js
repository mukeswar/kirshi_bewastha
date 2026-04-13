// src/services/Admin/adminProductService.js
import {
    getAdminProductsApi,
    approveAdminProductApi,
    rejectAdminProductApi,
    getAdminProductByIdApi,
} from "../../api/Admin/productApi";

// 🔄 GET all admin products (with filters + pagination)
export const getAdminProductsService = async (params) => {
    try {
        const res = await getAdminProductsApi(params);
        // backend returns: { success, currentPage, totalPages, totalItems, data }
        return res.data;
    } catch (err) {
        throw err.response?.data || { message: "Failed to fetch products" };
    }
};

// ✅ APPROVE product
export const approveAdminProductService = async (id) => {
    try {
        const res = await approveAdminProductApi(id);
        // backend returns: { success, message, data }
        return res.data;
    } catch (err) {
        throw err.response?.data || { message: "Failed to approve product" };
    }
};

// ❌ REJECT product (requires reason)
// payload: { id, reason }
export const rejectAdminProductService = async ({ id, reason }) => {
    try {
        const res = await rejectAdminProductApi({ id, reason });
        // backend returns: { success, message, data }
        return res.data;
    } catch (err) {
        throw err.response?.data || { message: "Failed to reject product" };
    }
};

// 🔍 GET single product by ID (admin)
export const getAdminProductByIdService = async (id) => {
    try {
        const res = await getAdminProductByIdApi(id);
        // backend returns: { success, data }
        return res.data;
    } catch (err) {
        throw (
            err.response?.data || {
                success: false,
                message: "Failed to fetch product",
            }
        );
    }
};
