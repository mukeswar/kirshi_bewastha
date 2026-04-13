// src/hooks/useProfileTan.js
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { getMyProfileService } from "../services/profileService";

const qk = {
    me: () => ["profile", "me"],
};

/**
 * ✅ GET: My profile
 * Backend: GET /profile/me
 * Response: { success, data: user }
 */
export const useMyProfileQuery = (enabled = true) => {
    const query = useQuery({
        queryKey: qk.me(),
        queryFn: getMyProfileService,
        enabled,
        keepPreviousData: true,
    });

    const user = useMemo(() => query.data?.data || null, [query.data]);

    return {
        ...query,
        user,
    };
};
