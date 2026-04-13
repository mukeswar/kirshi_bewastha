// src/services/Customer/profileService.js
import { updateCustomerProfileApi } from "../../api/Customer/customerProfileApi";

export const updateCustomerProfileService = async (formData) => {
    try {
        const res = await updateCustomerProfileApi(formData);
        return res.data; // { success, message, data: updatedUser }
    } catch (err) {
        throw (
            err?.response?.data || {
                message: "Failed to update profile",
            }
        );
    }
};
