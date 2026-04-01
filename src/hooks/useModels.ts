import useSWR from "swr";
import type { ModelsResponse } from "@/lib/types/api";

const fetcher = (url: string) => fetch(url).then((res) => res.json());

interface UseModelsOptions {
  company?: string;
  license?: string;
  sort?: string;
  order?: string;
  search?: string;
  modality?: string;
}

export function useModels(options: UseModelsOptions = {}) {
  const params = new URLSearchParams();
  if (options.company) params.set("company", options.company);
  if (options.license) params.set("license", options.license);
  if (options.sort) params.set("sort", options.sort);
  if (options.order) params.set("order", options.order);
  if (options.search) params.set("search", options.search);
  if (options.modality) params.set("modality", options.modality);

  const queryString = params.toString();
  const url = `/api/models${queryString ? `?${queryString}` : ""}`;

  const { data, error, isLoading, mutate } = useSWR<ModelsResponse>(url, fetcher, {
    revalidateOnFocus: false,
    revalidateOnReconnect: true,
    dedupingInterval: 60000,
  });

  return {
    models: data?.models || [],
    total: data?.total || 0,
    lastUpdated: data?.lastUpdated,
    isLoading,
    isError: !!error,
    mutate,
  };
}
