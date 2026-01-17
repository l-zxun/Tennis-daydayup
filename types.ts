
export interface Stats {
  forehand: number;
  backhand: number;
  serve: number;
  volley: number;
  footwork: number;
  mentality: number;
  health: number;
}

export interface Player {
  name: string;
  level: number;
  days: number;
  spent: number;
  stats: Stats;
  achievements: string[];
}

export interface Choice {
  label: string;
  action: () => void;
}

export interface Action {
  id: string;
  name: string;
  description: string;
  cost: number;
  healthImpact: number;
  statsGain: Partial<Stats>;
  icon: string;
}

export interface HistoryEvent {
  day: number;
  message: string;
  type: 'gain' | 'loss' | 'neutral' | 'event';
}
