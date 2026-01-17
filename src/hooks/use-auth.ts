import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../lib/api";
import { authStorage } from "../lib/auth-storage";
import { type User, type LoginRequest } from "../shared/schema";

export function useAuth() {
    const queryClient = useQueryClient();

    const user = useQuery<User | null>({
        queryKey: ["auth"],
        queryFn: async () => {
            const authData = await authStorage.getAuthData();
            return authData as User | null;
        },
    });

    const updateBusinessName = useMutation({
        mutationFn: async (businessName: string) => {
            const res = await api.post("/auth/settings/update-business-name", { businessName });
            return res.data;
        },
        onSuccess: async (data) => {
            await authStorage.saveAuthData(data);
            queryClient.setQueryData(["auth"], data);
        },
    });

    const updatePin = useMutation({
        mutationFn: async (data: { currentPin: string; newPin: string }) => {
            const res = await api.post("/auth/settings/update-pin", data);
            return res.data;
        },
    });

    const logout = async () => {
        try {
            console.log('[useAuth] Initiating logout...');
            // Attempt server-side logout but don't block on failure
            await api.post("/auth/logout").catch(e => console.warn('[useAuth] Server logout failed:', e.message));

            await authStorage.clearAuthData();
            queryClient.setQueryData(["auth"], null);
            queryClient.resetQueries();
            console.log('[useAuth] Logout complete');
        } catch (error) {
            console.error('[useAuth] Logout error:', error);
            // Still clear local data even if server call fails
            await authStorage.clearAuthData();
            queryClient.setQueryData(["auth"], null);
        }
    };

    return {
        user,
        updateBusinessName,
        updatePin,
        logout,
    };
}
