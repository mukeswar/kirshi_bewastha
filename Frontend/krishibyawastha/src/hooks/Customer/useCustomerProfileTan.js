// src/hooks/Customer/useCustomerProfileTan.js
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { updateCustomerProfileService } from "../../services/Customer/customerProfileService";

/**
 * Query keys (optional but useful for invalidations if you have "me" query)
 */
const qk = {
    root: () => ["customerProfile"],
    me: () => ["customerProfile", "me"],
};

/**
 * ✅ PUT: Update customer profile
 * Backend: PUT /customer/profile/update
 * Body: multipart/form-data (name, username, password, location[district], location[municipality], profilePic(file))
 */
export const useUpdateCustomerProfileMutation = () => {
    const qc = useQueryClient();

    return useMutation({
        mutationFn: (formData) => updateCustomerProfileService(formData),
        onSuccess: (data) => {
            toast.success(data?.message || "Profile updated");
            // If you have any "me" / user profile queries, refresh them:
            qc.invalidateQueries({ queryKey: qk.root() });
            qc.invalidateQueries({ queryKey: qk.me() });
        },
        onError: (err) => toast.error(err?.message || "Failed to update profile"),
    });
};
