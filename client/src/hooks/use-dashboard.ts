import { useQuery } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { 
  type DashboardStats, 
  type ClusterFeatureAvg, 
  type PCADataPoint,
  type PaginatedResponse,
  type Customer
} from "@shared/schema";

// Query keys for cache invalidation
const KEYS = {
  stats: [api.dashboard.stats.path],
  features: [api.dashboard.features.path],
  pca: [api.dashboard.pca.path],
  customers: (params: Record<string, any>) => [api.customers.list.path, params],
};

export function useDashboardStats() {
  return useQuery({
    queryKey: KEYS.stats,
    queryFn: async () => {
      const res = await fetch(api.dashboard.stats.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch dashboard stats");
      // In a real app we'd parse with Zod schema from routes, casting for now as per plan
      return (await res.json()) as DashboardStats;
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

export function useClusterFeatures() {
  return useQuery({
    queryKey: KEYS.features,
    queryFn: async () => {
      const res = await fetch(api.dashboard.features.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch cluster features");
      return (await res.json()) as ClusterFeatureAvg[];
    },
    staleTime: 1000 * 60 * 5,
  });
}

export function usePCAData() {
  return useQuery({
    queryKey: KEYS.pca,
    queryFn: async () => {
      const res = await fetch(api.dashboard.pca.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch PCA data");
      return (await res.json()) as PCADataPoint[];
    },
    staleTime: 1000 * 60 * 5,
  });
}

export interface CustomerFilters {
  page?: number;
  limit?: number;
  cluster?: string;
  search?: string;
}

export function useCustomers(filters: CustomerFilters = {}) {
  return useQuery({
    queryKey: KEYS.customers(filters),
    queryFn: async () => {
      const params = {
        page: filters.page || 1,
        limit: filters.limit || 50,
        ...(filters.cluster ? { cluster: filters.cluster } : {}),
        ...(filters.search ? { search: filters.search } : {}),
      };
      
      const url = `${api.customers.list.path}?${new URLSearchParams(params as any)}`;
      const res = await fetch(url, { credentials: "include" });
      
      if (!res.ok) throw new Error("Failed to fetch customers");
      return (await res.json()) as PaginatedResponse<Customer>;
    },
    placeholderData: (prev) => prev, // Keep previous data while fetching new page
  });
}
