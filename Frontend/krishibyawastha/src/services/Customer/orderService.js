// src/services/customer/ordersService.js
import { ordersApi } from "../../api/Customer/orderApi";

// PLACE ORDER
export const placeOrderService = async (payload) => {
    try {
        const res = await ordersApi.placeOrder(payload);
        return res.data;
    } catch (err) {
        throw (
            err.response?.data || { message: "Failed to place order. Please try again." }
        );
    }
};

// GET MY ORDERS
export const getMyOrdersService = async (params = {}) => {
    try {
        const res = await ordersApi.getMyOrders(params);
        return res.data;
    } catch (err) {
        throw (
            err.response?.data || { message: "Failed to fetch orders. Please try again." }
        );
    }
};

// BARGAIN ORDER
export const bargainOrderService = async (orderId, payload) => {
    try {
        const res = await ordersApi.bargainOrder(orderId, payload);
        return res.data;
    } catch (err) {
        throw (
            err.response?.data || { message: "Failed to submit bargain. Please try again." }
        );
    }
};

// CANCEL PENDING ORDER
export const cancelOrderService = async (orderId, payload = {}) => {
    try {
        const res = await ordersApi.cancelOrder(orderId, payload);
        return res.data;
    } catch (err) {
        throw (
            err.response?.data || { message: "Failed to cancel order. Please try again." }
        );
    }
};

// CANCEL ACCEPTED ORDER
export const cancelAcceptedOrderService = async (orderId, payload = {}) => {
    try {
        const res = await ordersApi.cancelAcceptedOrder(orderId, payload);
        return res.data;
    } catch (err) {
        throw (
            err.response?.data || { message: "Failed to cancel accepted order. Please try again." }
        );
    }
};