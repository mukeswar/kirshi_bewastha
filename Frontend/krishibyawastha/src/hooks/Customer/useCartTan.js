// src/hooks/Customer/useCartTan.js
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import {
    addToCartService,
    getMyCartService,
    removeFromCartService,
    clearCartService,
    placeOrderFromCartService,
} from "../../services/Customer/cartService";

const CART_QUERY_KEY = ["myCart"];

export const useMyCartQuery = () => {
    const query = useQuery({
        queryKey: CART_QUERY_KEY,
        queryFn: getMyCartService,
        staleTime: 30 * 1000,
    });

    const cart = query.data?.data || { items: [], totalAmount: 0 };
    const items = cart?.items || [];
    const totalAmount = cart?.totalAmount || 0;

    const totalItems = items.reduce((sum, it) => sum + (it?.quantity || 0), 0);

    return {
        ...query,
        cart,
        items,
        totalAmount,
        totalItems,
    };
};

export const useAddToCartMutation = () => {
    const qc = useQueryClient();

    return useMutation({
        // ✅ service expects payload: { productId, quantity }
        mutationFn: (payload) => addToCartService(payload),

        onSuccess: (res) => {
            toast.success(res?.message || "Item added to cart");
            qc.invalidateQueries({ queryKey: CART_QUERY_KEY });
        }
    });
};

export const useRemoveFromCartMutation = () => {
    const qc = useQueryClient();

    return useMutation({
        mutationFn: (productId) => removeFromCartService(productId),

        onSuccess: (res) => {
            toast.success(res?.message || "Item removed from cart");
            qc.invalidateQueries({ queryKey: CART_QUERY_KEY });
        }
    });
};

export const useClearCartMutation = () => {
    const qc = useQueryClient();

    return useMutation({
        mutationFn: () => clearCartService(),

        onSuccess: (res) => {
            toast.success(res?.message || "Cart cleared");
            qc.invalidateQueries({ queryKey: CART_QUERY_KEY });
        }
    });
};

export const usePlaceOrderFromCartMutation = () => {
    const qc = useQueryClient();

    return useMutation({
        // ✅ service expects payload
        mutationFn: (payload) => placeOrderFromCartService(payload),

        onSuccess: (res) => {
            toast.success(res?.message || "Order placed successfully");
            qc.invalidateQueries({ queryKey: CART_QUERY_KEY });
        },
    });
};
