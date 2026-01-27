import { useQuery } from "@tanstack/react-query";
import { api } from "@shared/routes";

export function useReputation() {
  return useQuery({
    queryKey: [api.reputation.get.path],
    queryFn: async () => {
      const res = await fetch(api.reputation.get.path);
      if (!res.ok) throw new Error("Failed to fetch reputation");
      return api.reputation.get.responses[200].parse(await res.json());
    },
  });
}
