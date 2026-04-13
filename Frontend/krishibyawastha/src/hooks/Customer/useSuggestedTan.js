// src/hooks/Customer/useSuggestedTan.js
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { getSuggestedProductsService } from "../../services/Customer/suggestedService";

/**
 * Query keys
 */
const qk = {
    root: () => ["customerSuggested"],
    list: () => ["customerSuggested", "list"],
};

/**
 * ✅ GET: Suggested products
 * Backend: GET /customer/suggested
 * Response: { success, source: "favorites" | "latest", data: products[] }
 */
export const useSuggestedProductsQuery = (enabled = true) => {
    const query = useQuery({
        queryKey: qk.list(),
        queryFn: getSuggestedProductsService,
        enabled: Boolean(enabled),
        keepPreviousData: true,
    });

    const derived = useMemo(() => {
        return {
            products: query.data?.data || [],
            source: query.data?.source || "latest",
            totalItems: (query.data?.data || []).length,
        };
    }, [query.data]);

    return { ...query, ...derived };
};
