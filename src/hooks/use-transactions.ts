import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api";
import { type TransactionWithCustomer, type InsertTransaction } from "../shared/schema";

export function useTransactions(filters?: { type?: string; startDate?: string; endDate?: string }) {
    const queryClient = useQueryClient();

    const transactions = useQuery<TransactionWithCustomer[]>({
        queryKey: ["/api/transactions", filters],
        queryFn: async () => {
            const res = await api.get("/transactions", { params: filters });
            return res.data;
        },
    });

    const createTransaction = useMutation({
        mutationFn: async (data: InsertTransaction & { customerName: string; phoneNumber: string; network: string }) => {
            const res = await api.post("/transactions", data);
            return res.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["/api/transactions"] });
            queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
        },
    });

    const deleteTransaction = useMutation({
        mutationFn: async (id: number) => {
            await api.delete(`/transactions/${id}`);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["/api/transactions"] });
            queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
        },
    });

    return {
        transactions,
        createTransaction,
        deleteTransaction,
    };
}
