import axios from "./api";

// GET /api/products?page=&limit=&search=
export const getProductsApi = (params) =>
    axios.get("/products", { params });

// GET /api/products/latest
export const getLatestProductsApi = () => axios.get("/products/latest");

// GET /api/products/:id
export const getProductByIdApi = (id) => axios.get(`/products/${id}`);