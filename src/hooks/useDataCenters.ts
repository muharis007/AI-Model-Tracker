import useSWR from "swr";
import type { DataCenter } from "@/lib/types/datacenter";

interface Arc {
  startLat: number;
  startLng: number;
  endLat: number;
  endLng: number;
  company: string;
}

interface DataCentersResponse {
  dataCenters: DataCenter[];
  total: number;
  arcs: Arc[];
}

const fetcher = (url: string) => fetch(url).then((res) => res.json());

interface UseDataCentersOptions {
  company?: string;
  region?: string;
  status?: string;
}

export function useDataCenters(options: UseDataCentersOptions = {}) {
  const params = new URLSearchParams();
  if (options.company) params.set("company", options.company);
  if (options.region) params.set("region", options.region);
  if (options.status) params.set("status", options.status);

  const queryString = params.toString();
  const url = `/api/datacenters${queryString ? `?${queryString}` : ""}`;

  const { data, error, isLoading } = useSWR<DataCentersResponse>(url, fetcher, {
    revalidateOnFocus: false,
    dedupingInterval: 60000,
  });

  return {
    dataCenters: data?.dataCenters || [],
    total: data?.total || 0,
    arcs: data?.arcs || [],
    isLoading,
    isError: !!error,
  };
}
