import { getCategoriesApi, createCategoryApi, deleteCategoryApi, updateCategoryApi } from "../../api/Admin/categoryApi";

// ✅ Fetch all categories
export const getCategoriesService = async () => {
    try {
        const res = await getCategoriesApi();
        return res.data;
    } catch (err) {
        throw err.response?.data || { message: "Failed to fetch categories" };
    }
}

// ✅ Create new category
// data: { name, description, color, nutritionTags: string[] }
export const createCategoryService = async (data) => {
    try {
        const payload = {
            ...data,
            nutritionTags: Array.isArray(data.nutritionTags)
                ? data.nutritionTags
                : [],
        };

        const res = await createCategoryApi(payload);
        // backend: { success, message, data }
        return res.data;
    } catch (err) {
        throw err.response?.data || { message: "Failed to create category" };
    }
};

// ✅ Update existing category
// args: { id, data }
export const updateCategoryService = async ({ id, data }) => {
    try {
        const payload = {
            ...data,
            ...(data.nutritionTags && {
                nutritionTags: Array.isArray(data.nutritionTags)
                    ? data.nutritionTags
                    : [],
            }),
        };

        const res = await updateCategoryApi(id, payload);
        // backend: { success, message, data }
        return res.data;
    } catch (err) {
        throw err.response?.data || { message: "Failed to update category" };
    }
};

// ✅ Delete category
// id: string
export const deleteCategoryService = async (id) => {
    try {
        const res = await deleteCategoryApi(id);
        // backend: { success, message }
        return res.data;
    } catch (err) {
        throw err.response?.data || { message: "Failed to delete category" };
    }
};