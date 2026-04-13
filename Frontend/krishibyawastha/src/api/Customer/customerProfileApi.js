// src/api/Customer/profileApi.js
import axios from "../api";

// PUT /customer/profile/update  (multipart/form-data if profilePic is included)
export const updateCustomerProfileApi = (formData) =>
    axios.put("/customer/profile/update", formData, {
        headers: { "Content-Type": "multipart/form-data" },
    });