// src/hooks/Customer/useOrdersTan.js
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";

import {
    placeOrderService,
    getMyOrdersService,
    bargainOrderService,
    cancelOrderService,
    cancelAcceptedOrderService,
} from "../../services/Customer/orderService";

// ✅ Query Keys
export const ordersKeys = {
    all: ["customerOrders"],
    list: (params) => ["customerOrders", "list", params],
};

// ===============================
// ✅ GET: My Orders (with filters)
// ===============================
export const useMyOrdersQuery = (params = {}, options = {}) => {
    return useQuery({
        queryKey: ordersKeys.list(params),
        queryFn: () => getMyOrdersService(params),
        enabled: options.enabled ?? true,
        keepPreviousData: true,
        staleTime: options.staleTime ?? 10_000,
    });
};

// ===============================
// ✅ POST: Place Order
// ===============================
export const usePlaceOrderMutation = () => {
    const qc = useQueryClient();

    return useMutation({
        mutationFn: (payload) => placeOrderService(payload),

        onSuccess: (data) => {
            toast.success(data?.message || "Order placed successfully");
            // refresh orders list
            qc.invalidateQueries({ queryKey: ordersKeys.all });
            // (optional) if you have cart query, refresh it too:
            qc.invalidateQueries({ queryKey: ["myCart"] });
            // (optional) refresh products if stock changes in UI:
            qc.invalidateQueries({ queryKey: ["products"] });
        }
    });
};

// ===============================
// ✅ POST: Bargain Order
// route: /customer/orders/bargain/:orderId
// ===============================
export const useBargainOrderMutation = () => {
    const qc = useQueryClient();

    return useMutation({
        mutationFn: ({ orderId, payload }) => bargainOrderService(orderId, payload),

        onSuccess: (data) => {
            toast.success(data?.message || "Bargain submitted successfully");
            qc.invalidateQueries({ queryKey: ordersKeys.all });
        }
    });
};

// ===============================
// ✅ POST: Cancel Pending Order
// route: /customer/orders/cancel/:orderId
// ===============================
export const useCancelOrderMutation = () => {
    const qc = useQueryClient();

    return useMutation({
        mutationFn: ({ orderId, payload }) => cancelOrderService(orderId, payload),

        onSuccess: (data) => {
            toast.success(data?.message || "Order cancelled");
            qc.invalidateQueries({ queryKey: ordersKeys.all });
            // stock restored -> refresh products (optional)
            qc.invalidateQueries({ queryKey: ["products"] });
        }
    });
};

// ===============================
// ✅ POST: Cancel Accepted Order
// route: /customer/orders/cancel-accepted/:orderId
// ===============================
export const useCancelAcceptedOrderMutation = () => {
    const qc = useQueryClient();

    return useMutation({
        mutationFn: ({ orderId, payload }) =>
            cancelAcceptedOrderService(orderId, payload),

        onSuccess: (data) => {
            toast.success(data?.message || "Accepted order cancelled");
            qc.invalidateQueries({ queryKey: ordersKeys.all });
            qc.invalidateQueries({ queryKey: ["products"] });
        }
    });
};
