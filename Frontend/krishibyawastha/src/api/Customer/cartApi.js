import axios from "../api";

export const addToCartApi = (payload) => axios.post("/customer/cart", payload);

export const getMyCartApi = () => axios.get("/customer/cart");

export const removeFromCartApi = (productId) =>
    axios.delete(`/customer/cart/remove-from-cart/${productId}`);

export const clearCartApi = () => axios.delete("/customer/cart/clear-cart");

export const placeOrderFromCartApi = (payload) =>
    axios.post("/customer/cart/place-order", payload);
