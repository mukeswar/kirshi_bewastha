// src/api/Farmer/ordersApi.js
import axios from "../api";

export const getFarmerOrdersApi = (params) =>
    axios.get("/farmer/orders", { params });

export const getFarmerOrdersDashboardApi = () =>
    axios.get("/farmer/orders/dashboard");

export const getFarmerOrderDetailApi = (id) =>
    axios.get(`/farmer/orders/${id}`);

export const acceptFarmerOrderApi = (id) =>
    axios.put(`/farmer/orders/${id}/accept`);

export const rejectFarmerOrderApi = (id, body) =>
    axios.put(`/farmer/orders/${id}/reject`, body); // body: { reason }

export const counterBargainFarmerOrderApi = (id, body) =>
    axios.put(`/farmer/orders/${id}/counter-bargain`, body); // body: { pricePerUnit, message? }

export const markProcessingFarmerOrderApi = (id) =>
    axios.put(`/farmer/orders/${id}/processing`);

export const markDeliveredFarmerOrderApi = (id) =>
    axios.put(`/farmer/orders/${id}/delivered`);

export const cancelFarmerOrderApi = (id, body) =>
    axios.put(`/farmer/orders/${id}/cancel`, body); // body: { message? }
