// src/hooks/Admin/useAdminCategory.js
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import {
    getCategoriesService,
    createCategoryService,
    deleteCategoryService,
    updateCategoryService,
} from "../../services/Admin/categoryService";

// 🔄 Fetch all categories
export const useAdminCategory = () => {
    const queryClient = useQueryClient();

    const query = useQuery({
        queryKey: ["adminCategories"],
        queryFn: getCategoriesService,
        onError: (error) => {
            error.message || "Failed to fetch categories";
        },
    });

    const categories = query.data?.data || [];

    return {
        ...query,
        categories,
    };
};

// ➕ Create category
export const useCreateCategory = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationKey: ["create-category"],
        mutationFn: createCategoryService, // (data) => createCategoryService(data)
        onSuccess: (res) => {
            toast.success(res?.message || "Category created successfully");
            queryClient.invalidateQueries(["adminCategories"]);
        },
        onError: (error) => {
            error?.message || "Failed to create category";
        },
    });
};

// ✏️ Update category
// usage: updateCategory({ id, data })
export const useUpdateCategory = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationKey: ["update-category"],
        mutationFn: ({ id, data }) => updateCategoryService({ id, data }),
        onSuccess: (res) => {
            toast.success(res?.message || "Category updated successfully");
            queryClient.invalidateQueries(["adminCategories"]);
        },
        onError: (error) => {
            error?.message || "Failed to update category";
        },
    });
};

// 🗑 Delete category
// usage: deleteCategory(id)
export const useDeleteCategory = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationKey: ["delete-category"],
        mutationFn: deleteCategoryService, // (id) => deleteCategoryService(id)
        onSuccess: (res) => {
            toast.success(res?.message || "Category deleted successfully");
            queryClient.invalidateQueries(["adminCategories"]);
        },
        onError: (error) => {
            error?.message || "Failed to delete category";
        },
    });
};
