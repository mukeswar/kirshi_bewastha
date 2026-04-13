import axios from "../api"

// GET all categories
export const getCategoriesApi = () => axios.get("/admin/category")

// CREATE new category
// payload: { name, description, color, nutritionTags: string[] }
export const createCategoryApi = (payload) =>
    axios.post("/admin/category", payload);

// UPDATE category
// payload: { name?, description?, color?, nutritionTags?: string[] }
export const updateCategoryApi = (id, payload) =>
    axios.put(`/admin/category/${id}`, payload);

// DELETE category
export const deleteCategoryApi = (id) =>
    axios.delete(`/admin/category/${id}`);