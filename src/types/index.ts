export interface Option {
  id: string;
  label: string;
  points: number;
  isKnockout: boolean;
  order: number;
}

export interface Criterion {
  id: string;
  label: string;
  description: string;
  order: number;
  options: Option[];
}

export interface Tier {
  id: string;
  label: string;
  min: number;
  max: number;
  color: string;
  action: string;
}

export interface SDR {
  id: string;
  name: string;
  token: string;
  createdAt: Date;
}

export interface Company {
  id: string;
  name: string;
  slug: string;
  adminToken: string;
  tierMode: 'percent' | 'absolute';
  criteria: Criterion[];
  tiers: Tier[];
  createdAt: Date;
}

export type Selections = Record<string, string>;

export interface ScoreResult {
  totalPoints: number;
  maxPoints: number;
  percent: number;
  tier: Tier | null;
  disqualified: boolean;
  knockoutOptionLabel?: string;
}

export interface Assessment {
  id: string;
  leadName: string;
  selections: Selections;
  totalPoints: number;
  maxPoints: number;
  percent: number;
  tierId: string | null;
  disqualified: boolean;
  exportedText: string;
  createdAt: Date;
}
