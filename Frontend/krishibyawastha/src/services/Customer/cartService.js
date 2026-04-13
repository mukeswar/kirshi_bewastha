// src/services/Customer/cartService.js
import {
    addToCartApi,
    getMyCartApi,
    removeFromCartApi,
    clearCartApi,
    placeOrderFromCartApi,
} from "../../api/Customer/cartApi";

export const addToCartService = async (payload) => {
    try {
        const res = await addToCartApi(payload);
        return res.data;
    } catch (err) {
        throw (
            err.response?.data || { message: "Failed to add item to cart. Please try again." }
        );
    }
};

export const getMyCartService = async () => {
    try {
        const res = await getMyCartApi();
        return res.data;
    } catch (err) {
        throw err.response?.data || { message: "Failed to load cart. Please try again." };
    }
};

export const removeFromCartService = async (productId) => {
    try {
        const res = await removeFromCartApi(productId);
        return res.data;
    } catch (err) {
        throw (
            err.response?.data || { message: "Failed to remove item from cart. Please try again." }
        );
    }
};

export const clearCartService = async () => {
    try {
        const res = await clearCartApi();
        return res.data;
    } catch (err) {
        throw err.response?.data || { message: "Failed to clear cart. Please try again." };
    }
};

export const placeOrderFromCartService = async (payload) => {
    try {
        const res = await placeOrderFromCartApi(payload);
        return res.data;
    } catch (err) {
        throw (
            err.response?.data || { message: "Failed to place order. Please try again." }
        );
    }
};
