// src/services/Farmer/categoryService.js
import { getFarmerCategoriesApi } from "../../api/Farmer/farmerCategoryApi";

export const getFarmerCategoriesService = async () => {
    try {
        const res = await getFarmerCategoriesApi();
        // backend returns: { success, data: categories }
        return res.data;
    } catch (err) {
        throw err.response?.data || { message: "Failed to fetch categories" };
    }
};
