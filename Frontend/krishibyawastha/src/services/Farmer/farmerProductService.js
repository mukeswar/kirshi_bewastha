// src/services/Farmer/farmerProductService.js
import {
    getFarmerProductsApi,
    getFarmerProductApi,
    createFarmerProductApi,
    updateFarmerProductApi,
    deleteFarmerProductApi,
} from "../../api/Farmer/farmerProductApi";

// 🔄 GET all products of farmer (with search + status + pagination)
export const getFarmerProductsService = async (params) => {
    try {
        const res = await getFarmerProductsApi(params);
        // backend: { success, currentPage, totalPages, totalItems, data }
        return res.data;
    } catch (err) {
        throw err.response?.data || { message: "Failed to fetch products" };
    }
};

// 🔄 GET single farmer product by id
export const getFarmerProductService = async (id) => {
    try {
        const res = await getFarmerProductApi(id);
        // { success, data }
        return res.data;
    } catch (err) {
        throw err.response?.data || { message: "Failed to fetch product details" };
    }
};

// ➕ CREATE product (expects FormData)
export const createFarmerProductService = async (formData) => {
    try {
        const res = await createFarmerProductApi(formData);
        // { success, message, data }
        return res.data;
    } catch (err) {
        throw err.response?.data || { message: "Failed to create product" };
    }
};

// ✏️ UPDATE product (expects { id, formData })
export const updateFarmerProductService = async ({ id, formData }) => {
    try {
        const res = await updateFarmerProductApi({ id, formData });
        // { success, message, data }
        return res.data;
    } catch (err) {
        throw err.response?.data || { message: "Failed to update product" };
    }
};

// 🗑 DELETE product
export const deleteFarmerProductService = async (id) => {
    try {
        const res = await deleteFarmerProductApi(id);
        // { success, message }
        return res.data;
    } catch (err) {
        throw err.response?.data || { message: "Failed to delete product" };
    }
};
