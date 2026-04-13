// src/api/Farmer/farmerProductApi.js
import axios from "../api";

/**
 * GET /farmer/products/my-products
 * query: { page, limit, search, status }
 */
export const getFarmerProductsApi = (params) => {
    return axios.get("/farmer/products/my-products", { params });
};

/**
 * GET /farmer/products/:id
 */
export const getFarmerProductApi = (id) => {
    return axios.get(`/farmer/products/my-products/${id}`);
};

/**
 * POST /farmer/products
 *
 * data MUST be FormData when sending images (multipart/form-data).
 * Backend: reads req.files for images, req.body.* for other fields.
 */
export const createFarmerProductApi = (formData) => {
    return axios.post("/farmer/products", formData);
};

/**
 * PUT /farmer/products/update/:id
 *
 * data MUST be FormData when sending images (multipart/form-data).
 */
export const updateFarmerProductApi = ({ id, formData }) => {
    return axios.put(`/farmer/products/update/${id}`, formData);
};

/**
 * DELETE /farmer/products/delete/:id
 */
export const deleteFarmerProductApi = (id) => {
    return axios.delete(`/farmer/products/delete/${id}`);
};
