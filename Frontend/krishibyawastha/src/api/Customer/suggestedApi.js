// src/api/Customer/suggestedApi.js
import axios from "../api";

// GET /customer/suggested
export const getSuggestedProductsApi = () => axios.get("/customer/suggested");
