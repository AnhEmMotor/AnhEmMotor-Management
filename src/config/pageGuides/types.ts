export interface PageGuideStep {
  title: string;
  items: string[];
}

export interface PageGuideConfig {
  id: string;
  title: string;
  description: string;
  steps: PageGuideStep[];
  notes?: string[];
}
