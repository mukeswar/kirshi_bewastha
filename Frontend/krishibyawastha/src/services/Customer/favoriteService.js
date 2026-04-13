// src/services/Customer/favoriteService.js
import {
    addToFavoriteApi,
    removeFromFavoriteApi,
    getMyFavoritesApi,
    checkFavoriteApi,
} from "../../api/Customer/favoriteApi";

export const addToFavoriteService = async ({ productId }) => {
    try {
        const res = await addToFavoriteApi({ productId });
        return res.data;
    } catch (err) {
        throw (
            err.response?.data || { message: "Failed to add to favorites" }
        );
    }
};

export const removeFromFavoriteService = async (productId) => {
    try {
        const res = await removeFromFavoriteApi(productId);
        return res.data;
    } catch (err) {
        throw (
            err.response?.data || { message: "Failed to remove from favorites" }
        );
    }
};

export const getMyFavoritesService = async () => {
    try {
        const res = await getMyFavoritesApi();
        return res.data;
    } catch (err) {
        throw err.response?.data || { message: "Failed to fetch favorites" };
    }
};

export const checkFavoriteService = async (productId) => {
    try {
        const res = await checkFavoriteApi(productId);
        return res.data;
    } catch (err) {
        throw err.response?.data || { message: "Failed to check favorite" };
    }
};
