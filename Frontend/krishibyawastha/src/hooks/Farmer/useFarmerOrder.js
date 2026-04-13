// src/hooks/Farmer/useFarmerOrdersTan.js
import { useMemo } from "react";
import { toast } from "react-toastify";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
    getFarmerOrdersService,
    getFarmerOrdersDashboardService,
    getFarmerOrderDetailService,
    acceptFarmerOrderService,
    rejectFarmerOrderService,
    counterBargainFarmerOrderService,
    markProcessingFarmerOrderService,
    markDeliveredFarmerOrderService,
    cancelFarmerOrderService,
} from "../../services/Farmer/farmerOrderService";

/**
 * ✅ Query Keys
 * - list uses params object
 * - invalidate uses the root "farmerOrders"
 */
const qk = {
    list: (params) => ["farmerOrders", params],
    root: () => ["farmerOrders"],
    dashboard: () => ["farmerOrdersDashboard"],
    detail: (id) => ["farmerOrderDetail", id],
};

/**
 * ✅ GET: Orders list (paginated + filters)
 * Expects params: { page, limit, status, search }
 * Backend: GET /farmer/orders?page&limit&status&search
 * Response: { success, currentPage, totalPages, totalItems, data }
 */
export const useFarmerOrdersQuery = ({
    page = 1,
    limit = 10,
    status = "all",
    search = "",
} = {}) => {
    const params = useMemo(() => {
        const s = (search || "").trim();
        return {
            page,
            limit,
            status,
            ...(s ? { search: s } : {}), // only send when non-empty
        };
    }, [page, limit, status, search]);

    const query = useQuery({
        queryKey: qk.list(params),
        queryFn: () => getFarmerOrdersService(params),
        keepPreviousData: true,
    });

    const derived = useMemo(() => {
        const payload = query.data || {};
        return {
            items: payload?.data || [],
            currentPage: payload?.currentPage ?? page,
            totalPages: payload?.totalPages ?? 1,
            totalItems: payload?.totalItems ?? 0,
        };
    }, [query.data, page]);

    return { ...query, ...derived };
};

/**
 * ✅ GET: Dashboard stats
 * Backend: GET /farmer/orders/dashboard
 */
export const useFarmerOrdersDashboardQuery = () => {
    return useQuery({
        queryKey: qk.dashboard(),
        queryFn: getFarmerOrdersDashboardService,
    });
};

/**
 * ✅ GET: Single order detail
 * Expects id (string)
 * Backend: GET /farmer/orders/:id
 */
export const useFarmerOrderDetailQuery = (id, enabled = true) => {
    return useQuery({
        queryKey: qk.detail(id),
        queryFn: () => getFarmerOrderDetailService(id),
        enabled: Boolean(id) && enabled,
    });
};

/**
 * ✅ PUT: Accept order
 * Expects payload: id (string)
 * Backend: PUT /farmer/orders/:id/accept
 */
export const useAcceptFarmerOrderMutation = () => {
    const qc = useQueryClient();

    return useMutation({
        mutationFn: (id) => acceptFarmerOrderService(id),
        onSuccess: (data) => {
            toast.success(data?.message || "Order accepted");
            qc.invalidateQueries({ queryKey: qk.root() });
            qc.invalidateQueries({ queryKey: qk.dashboard() });
        },
        onError: (err) => toast.error(err?.message || "Failed to accept order"),
    });
};

/**
 * ✅ PUT: Reject order
 * Expects payload: { id, reason }
 * Backend: PUT /farmer/orders/:id/reject  body: { reason }
 */
export const useRejectFarmerOrderMutation = () => {
    const qc = useQueryClient();

    return useMutation({
        mutationFn: ({ id, reason }) => rejectFarmerOrderService({ id, reason }),
        onSuccess: (data) => {
            toast.success(data?.message || "Order rejected");
            qc.invalidateQueries({ queryKey: qk.root() });
            qc.invalidateQueries({ queryKey: qk.dashboard() });
        },
        onError: (err) => toast.error(err?.message || "Failed to reject order"),
    });
};

/**
 * ✅ PUT: Counter bargain
 * Expects payload: { id, pricePerUnit, message? }
 * Backend: PUT /farmer/orders/:id/counter-bargain body: { pricePerUnit, message? }
 */
export const useCounterBargainFarmerOrderMutation = () => {
    const qc = useQueryClient();

    return useMutation({
        mutationFn: ({ id, pricePerUnit, message }) =>
            counterBargainFarmerOrderService({ id, pricePerUnit, message }),
        onSuccess: (data) => {
            toast.success(data?.message || "Counter offer sent");
            qc.invalidateQueries({ queryKey: qk.root() });
            qc.invalidateQueries({ queryKey: qk.dashboard() });
        },
        onError: (err) =>
            toast.error(err?.message || "Failed to send counter offer"),
    });
};

/**
 * ✅ PUT: Mark processing
 * Expects payload: id (string)
 * Backend: PUT /farmer/orders/:id/processing
 */
export const useMarkProcessingFarmerOrderMutation = () => {
    const qc = useQueryClient();

    return useMutation({
        mutationFn: (id) => markProcessingFarmerOrderService(id),
        onSuccess: (data) => {
            toast.success(data?.message || "Order marked as processing");
            qc.invalidateQueries({ queryKey: qk.root() });
            qc.invalidateQueries({ queryKey: qk.dashboard() });
        },
        onError: (err) =>
            toast.error(err?.message || "Failed to mark as processing"),
    });
};

/**
 * ✅ PUT: Mark delivered
 * Expects payload: id (string)
 * Backend: PUT /farmer/orders/:id/delivered
 */
export const useMarkDeliveredFarmerOrderMutation = () => {
    const qc = useQueryClient();

    return useMutation({
        mutationFn: (id) => markDeliveredFarmerOrderService(id),
        onSuccess: (data) => {
            toast.success(data?.message || "Order marked as delivered");
            qc.invalidateQueries({ queryKey: qk.root() });
            qc.invalidateQueries({ queryKey: qk.dashboard() });
        },
        onError: (err) =>
            toast.error(err?.message || "Failed to mark as delivered"),
    });
};

/**
 * ✅ PUT: Cancel order (pending or processing)
 * Expects payload: { id, message? }
 * Backend: PUT /farmer/orders/:id/cancel body: { message? }
 */
export const useCancelFarmerOrderMutation = () => {
    const qc = useQueryClient();

    return useMutation({
        mutationFn: ({ id, message }) => cancelFarmerOrderService({ id, message }),
        onSuccess: (data) => {
            toast.success(data?.message || "Order cancelled");
            qc.invalidateQueries({ queryKey: qk.root() });
            qc.invalidateQueries({ queryKey: qk.dashboard() });
        },
        onError: (err) => toast.error(err?.message || "Failed to cancel order"),
    });
};
