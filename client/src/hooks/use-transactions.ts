import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";

export function useTransactions(filters?: { type?: 'sale' | 'expense', limit?: number }) {
  return useQuery({
    queryKey: [api.transactions.list.path, filters],
    queryFn: async () => {
      const url = filters 
        ? `${api.transactions.list.path}?${new URLSearchParams(filters as any).toString()}`
        : api.transactions.list.path;
      
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch transactions");
      return api.transactions.list.responses[200].parse(await res.json());
    },
  });
}

export function useTransactionSummary() {
  return useQuery({
    queryKey: [api.transactions.summary.path],
    queryFn: async () => {
      const res = await fetch(api.transactions.summary.path);
      if (!res.ok) throw new Error("Failed to fetch summary");
      return api.transactions.summary.responses[200].parse(await res.json());
    },
  });
}

export function useCreateTransaction() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: z.infer<typeof api.transactions.create.input>) => {
      const res = await fetch(api.transactions.create.path, {
        method: api.transactions.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!res.ok) throw new Error("Failed to create transaction");
      return api.transactions.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.transactions.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.transactions.summary.path] });
      toast({
        title: "Success",
        description: "Transaction recorded successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Could not save transaction. Try again.",
        variant: "destructive",
      });
    },
  });
}
