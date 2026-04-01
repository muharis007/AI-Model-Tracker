import useSWR from "swr";
import type { BenchmarksResponse } from "@/lib/types/api";

const fetcher = (url: string) => fetch(url).then((res) => res.json());

interface UseBenchmarksOptions {
  models?: string[];
  benchmarks?: string[];
}

export function useBenchmarks(options: UseBenchmarksOptions = {}) {
  const params = new URLSearchParams();
  if (options.models?.length) params.set("models", options.models.join(","));
  if (options.benchmarks?.length) params.set("benchmarks", options.benchmarks.join(","));

  const queryString = params.toString();
  const url = `/api/benchmarks${queryString ? `?${queryString}` : ""}`;

  const { data, error, isLoading } = useSWR<BenchmarksResponse>(url, fetcher, {
    revalidateOnFocus: false,
    dedupingInterval: 60000,
  });

  return {
    comparisons: data?.comparisons || [],
    benchmarks: data?.benchmarks || [],
    isLoading,
    isError: !!error,
  };
}
