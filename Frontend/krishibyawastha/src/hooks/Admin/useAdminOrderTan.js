// src/hooks/Admin/useAdminOrdersTan.js
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { adminOrdersService } from "../../services/Admin/adminOrderService";

const QK = {
    orders: ["adminOrders"],
    list: (params) => ["adminOrders", "list", params],
    detail: (id) => ["adminOrders", "detail", id],
};

export const useAdminOrdersQuery = (params, options = {}) => {
    const q = useQuery({
        queryKey: QK.list(params || {}),
        queryFn: () => adminOrdersService.getAll(params || {}),
        keepPreviousData: true,
        staleTime: 15 * 1000,
        ...options,
    });

    const derived = useMemo(() => {
        const d = q.data || {};
        return {
            items: Array.isArray(d?.data) ? d.data : [],
            currentPage: Number(d?.currentPage || params?.page || 1),
            totalPages: Number(d?.totalPages || 1),
            totalItems: Number(d?.totalItems || 0),
        };
    }, [q.data, params?.page]);

    return { ...q, ...derived };
};

export const useAdminOrderByIdQuery = (id, options = {}) => {
    const enabled = !!id && (options?.enabled ?? true);

    const q = useQuery({
        queryKey: QK.detail(id),
        queryFn: () => adminOrdersService.getById(id),
        enabled,
        staleTime: 15 * 1000,
        ...options,
    });

    const order = useMemo(() => q.data?.data || null, [q.data]);

    return { ...q, order };
};
