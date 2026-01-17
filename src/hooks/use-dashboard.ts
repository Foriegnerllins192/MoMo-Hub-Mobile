import { useQuery } from "@tanstack/react-query";
import api from "../lib/api";
import { type DashboardStats, type StorageStats } from "../shared/schema";

export function useDashboardStats() {
    return useQuery<DashboardStats>({
        queryKey: ["/api/dashboard/stats"],
        queryFn: async () => {
            const res = await api.get("/dashboard/stats");
            return res.data;
        },
    });
}

export function useStorageStats() {
    return useQuery<StorageStats>({
        queryKey: ["/api/dashboard/storage"],
        queryFn: async () => {
            const res = await api.get("/dashboard/storage");
            return res.data;
        },
    });
}
