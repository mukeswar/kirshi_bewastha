// src/api/customer/ordersApi.js
import api from "../api";

export const ordersApi = {
    // POST /customer/orders
    placeOrder: (payload) => api.post("/customer/orders", payload),

    // GET /customer/orders?page=&limit=&status=
    getMyOrders: (params) => api.get("/customer/orders", { params }),

    // POST /customer/orders/bargain/:orderId
    bargainOrder: (orderId, payload) =>
        api.post(`/customer/orders/bargain/${orderId}`, payload),

    // POST /customer/orders/cancel/:orderId
    cancelOrder: (orderId, payload) =>
        api.post(`/customer/orders/cancel/${orderId}`, payload),

    // POST /customer/orders/cancel-accepted/:orderId
    cancelAcceptedOrder: (orderId, payload) =>
        api.post(`/customer/orders/cancel-accepted/${orderId}`, payload),
};