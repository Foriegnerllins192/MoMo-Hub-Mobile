import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../lib/api";
import { type BackupMetadata } from "../shared/schema";

export function useBackups() {
    const queryClient = useQueryClient();

    const backups = useQuery<BackupMetadata[]>({
        queryKey: ["/api/backup"],
        queryFn: async () => {
            const res = await api.get("/backup");
            return res.data;
        },
    });

    const createBackup = useMutation({
        mutationFn: async () => {
            const res = await api.post("/backup");
            return res.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["/api/backup"] });
            queryClient.invalidateQueries({ queryKey: ["/api/dashboard/storage"] });
        },
    });

    const restoreBackup = useMutation({
        mutationFn: async (id: string) => {
            const res = await api.post("/backup/restore", { backupId: id });
            return res.data;
        },
        onSuccess: () => {
            // Potentially reload data or force app restart/re-fetch everything
            queryClient.invalidateQueries();
        },
    });

    return {
        backups,
        createBackup,
        restoreBackup,
    };
}
