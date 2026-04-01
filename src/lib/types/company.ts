export interface Company {
  id: string;
  name: string;
  logoUrl?: string;
  hq: string;
  country: string;
  founded: number;
  website: string;
  modelCount?: number;
  latestModel?: string;
}
