// src/api/Customer/favoriteApi.js
import axios from "../api";

// Base route: /customer/favorites

export const addToFavoriteApi = (payload) =>
    axios.post("/customer/favorites", payload); // { productId }

export const removeFromFavoriteApi = (productId) =>
    axios.delete(`/customer/favorites/${productId}`);

export const getMyFavoritesApi = () => axios.get("/customer/favorites");

export const checkFavoriteApi = (productId) =>
    axios.get(`/customer/favorites/${productId}`);
