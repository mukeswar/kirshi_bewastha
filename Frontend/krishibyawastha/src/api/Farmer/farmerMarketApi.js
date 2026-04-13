// src/api/Farmer/marketPriceApi.js
import axios from "../api"; // your main axios instance

// GET /farmer/market?cropName=&region=&page=&limit=
export const getFarmerMarketPricesApi = (params = {}) => {
    return axios.get("/farmer/market", { params });
};
