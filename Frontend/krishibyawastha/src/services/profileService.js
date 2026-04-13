// src/services/profileService.js
import { getMyProfileApi } from "../api/profileApi";

export const getMyProfileService = async () => {
    try {
        const res = await getMyProfileApi();
        return res.data; // { success, data: user }
    } catch (err) {
        throw (
            err?.response?.data || {
                message: "Failed to fetch profile",
            }
        );
    }
};
