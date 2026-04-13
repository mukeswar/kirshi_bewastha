// src/api/Admin/adminProductApi.js
import axios from "../api";

// GET /admin/products?status=&search=&page=&limit=
export const getAdminProductsApi = (params) =>
    axios.get("/admin/products", { params });

// PUT /admin/products/approve/:id
export const approveAdminProductApi = (id) =>
    axios.put(`/admin/products/approve/${id}`);

// PUT /admin/products/reject/:id  Body: { reason }
export const rejectAdminProductApi = ({ id, reason }) =>
    axios.put(`/admin/products/reject/${id}`, { reason });

export const getAdminProductByIdApi = (id) =>
    axios.get(`/admin/products/${id}`);
