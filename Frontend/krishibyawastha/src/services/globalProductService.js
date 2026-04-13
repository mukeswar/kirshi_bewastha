import { getProductsApi, getLatestProductsApi, getProductByIdApi } from "../api/globalProductApi";

export const getProductsService = async (params) => {
    try {
        const res = await getProductsApi(params);
        return res.data;
    } catch (err) {
        throw (
            err?.response?.data || {
                message: "Failed to fetch products",
            }
        );
    }
};

export const getLatestProductsService = async () => {
    try {
        const res = await getLatestProductsApi();
        return res.data;
    } catch (err) {
        throw (
            err?.response?.data || {
                message: "Failed to fetch latest products",
            }
        );
    }
};

export const getProductByIdService = async (id) => {
    try {
        const res = await getProductByIdApi(id);
        return res.data;
    } catch (err) {
        throw (
            err?.response?.data || {
                success: false,
                message: "Failed to fetch product details.",
            }
        );
    }
};