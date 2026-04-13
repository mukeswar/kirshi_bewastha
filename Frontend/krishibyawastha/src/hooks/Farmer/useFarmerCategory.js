// src/hooks/Farmer/useFarmerCategory.js
import { useQuery } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { getFarmerCategoriesService } from "../../services/Farmer/farmerCategoryService";

export const useFarmerCategory = () => {
    const query = useQuery({
        queryKey: ["farmerCategories"],
        queryFn: getFarmerCategoriesService,
        onError: (error) => {
            toast.error(error?.message || "Failed to fetch categories");
        },
    });

    const categories = query.data?.data || [];

    return {
        ...query,

        categories,
    };
};
