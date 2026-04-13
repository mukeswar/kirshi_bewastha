// src/hooks/Customer/useFavoritesTan.js
import { useMemo } from "react";
import { toast } from "react-toastify";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
    addToFavoriteService,
    removeFromFavoriteService,
    getMyFavoritesService,
    checkFavoriteService,
} from "../../services/Customer/favoriteService";

/**
 * Query keys
 */
const qk = {
    root: () => ["customerFavorites"],
    list: () => ["customerFavorites", "list"],
    check: (productId) => ["customerFavorites", "check", productId],
};

/**
 * ✅ GET: My favorites list
 * Backend: GET /customer/favorites
 * Response: { success, data: favorites[] }
 */
export const useMyFavoritesQuery = () => {
    const query = useQuery({
        queryKey: qk.list(),
        queryFn: getMyFavoritesService,
        keepPreviousData: true,
    });

    const favorites = useMemo(() => query.data?.data || [], [query.data]);

    return {
        ...query,
        favorites,
        totalItems: favorites.length,
    };
};

/**
 * ✅ GET: Check if a product is favorite
 * Backend: GET /customer/favorites/:productId
 * Response: { success, isFavorite: boolean }
 */
export const useCheckFavoriteQuery = (productId, enabled = true) => {
    const query = useQuery({
        queryKey: qk.check(productId),
        queryFn: () => checkFavoriteService(productId),
        enabled: Boolean(productId) && enabled,
    });

    return {
        ...query,
        isFavorite: Boolean(query.data?.isFavorite),
    };
};

/**
 * ✅ POST: Add to favorites
 * Backend: POST /customer/favorites  body: { productId }
 */
export const useAddToFavoriteMutation = () => {
    const qc = useQueryClient();

    return useMutation({
        mutationFn: ({ productId }) => addToFavoriteService({ productId }),
        onSuccess: (data) => {
            toast.success(data?.message || "Added to favorites");
            qc.invalidateQueries({ queryKey: qk.root() });
        },
        onError: (err) =>
            toast.error(err?.message || "Failed to add to favorites"),
    });
};

/**
 * ✅ DELETE: Remove from favorites
 * Backend: DELETE /customer/favorites/:productId
 */
export const useRemoveFromFavoriteMutation = () => {
    const qc = useQueryClient();

    return useMutation({
        mutationFn: (productId) => removeFromFavoriteService(productId),
        onSuccess: (data) => {
            toast.success(data?.message || "Removed from favorites");
            qc.invalidateQueries({ queryKey: qk.root() });
        },
        onError: (err) =>
            toast.error(err?.message || "Failed to remove from favorites"),
    });
};

/**
 * ✅ Convenience hook: toggle favorite (uses add/remove)
 * Usage:
 * const { toggle, isPending } = useToggleFavorite();
 * toggle({ productId, isFavorite })
 */
export const useToggleFavorite = () => {
    const addMut = useAddToFavoriteMutation();
    const removeMut = useRemoveFromFavoriteMutation();

    const isPending = addMut.isPending || removeMut.isPending;

    const toggle = ({ productId, isFavorite }) => {
        if (!productId) return;

        if (isFavorite) {
            removeMut.mutate(productId);
        } else {
            addMut.mutate({ productId });
        }
    };

    return { toggle, isPending, addMut, removeMut };
};
