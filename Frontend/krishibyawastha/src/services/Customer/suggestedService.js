// src/services/Customer/suggestedService.js
import { getSuggestedProductsApi } from "../../api/Customer/suggestedApi";

export const getSuggestedProductsService = async () => {
    try {
        const res = await getSuggestedProductsApi();
        return res.data; // { success, source, data }
    } catch (err) {
        throw (
            err?.response?.data || {
                message: "Failed to fetch suggested products",
            }
        );
    }
};
