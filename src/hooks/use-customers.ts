import { useQuery } from "@tanstack/react-query";
import api from "../lib/api";
import { type Customer } from "../shared/schema";

export function useCustomers(search?: string) {
    return useQuery<Customer[]>({
        queryKey: ["/api/customers", search],
        queryFn: async () => {
            const res = await api.get("/customers", {
                params: search ? { search } : {},
            });
            return res.data;
        },
    });
}

export function useCustomer(id: number) {
    return useQuery<Customer>({
        queryKey: ["/api/customers", id],
        queryFn: async () => {
            const res = await api.get(`/customers/${id}`);
            return res.data;
        },
    });
}
