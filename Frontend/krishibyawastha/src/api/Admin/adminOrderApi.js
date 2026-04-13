// src/api/Admin/adminOrdersApi.js
import axios from "../api";

// GET /admin/orders?page=&limit=&status=&search=
export const getAdminOrdersApi = (params) => axios.get("/admin/orders", { params });

// GET /admin/orders/:id
export const getAdminOrderByIdApi = (id) => axios.get(`/admin/orders/${id}`);
