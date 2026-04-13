// src/api/Admin/marketPriceApi.js
import axios from "../api";

// GET /admin/market?cropName=&region=&page=&limit=
export const getMarketPricesApi = (params) =>
    axios.get("/admin/market", { params },);

// POST /admin/market
export const addMarketPriceApi = (data) =>
    axios.post("/admin/market", data);

// PUT /admin/market/:id
export const updateMarketPriceApi = ({ id, data }) =>
    axios.put(`/admin/market/${id}`, data);

// DELETE /admin/market/:id
export const deleteMarketPriceApi = (id) =>
    axios.delete(`/admin/market/${id}`);
