export interface DataCenter {
  id: string;
  name: string;
  company: string;
  lat: number;
  lng: number;
  city: string;
  country: string;
  region: string;
  status: "operational" | "under-construction" | "planned";
  type: "ai-training" | "cloud-compute" | "research" | "general";
  capacity?: string;
  gpuType?: string;
  yearOpened?: number;
  investmentUsd?: number;
  notes?: string;
  sourceUrl?: string;
}
