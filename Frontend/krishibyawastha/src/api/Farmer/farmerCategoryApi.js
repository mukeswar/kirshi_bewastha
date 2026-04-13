// src/api/Farmer/categoryApi.js
import axios from "../api"; // ⬅️ keep same instance, adjust path if needed

// GET /farmer/category
export const getFarmerCategoriesApi = () => {
    return axios.get("/farmer/category");
};
