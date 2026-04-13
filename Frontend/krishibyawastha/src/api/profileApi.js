// src/api/profileApi.js
import axios from "./api";

// GET /profile/me
export const getMyProfileApi = () => axios.get("/profile/me");
