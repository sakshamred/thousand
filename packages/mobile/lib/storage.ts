import AsyncStorage from '@react-native-async-storage/async-storage';

const HISTORY_KEY = '1000_history';

export interface Persona {
  name: string;
  role: string;
  sentiment: 'loved' | 'meh' | 'bounced';
  reaction: string;
}

export interface Stats {
  retention: number;
  rageQuits: number;
  fans: number;
  confused: number;
}

export interface Report {
  landed: string[];
  killed: string[];
  getsIt: string[];
  bounced: string[];
  verdict: string;
}

export interface SimulationRun {
  id: string;
  idea: string;
  stats: Stats;
  report: Report;
  personas: Persona[];
  timestamp: number;
}

export async function saveRun(run: Omit<SimulationRun, 'id' | 'timestamp'>): Promise<SimulationRun> {
  const history = await getHistory();
  const newRun: SimulationRun = {
    ...run,
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    timestamp: Date.now(),
  };
  history.unshift(newRun);
  await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  return newRun;
}

export async function getHistory(): Promise<SimulationRun[]> {
  const raw = await AsyncStorage.getItem(HISTORY_KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export async function deleteRun(id: string): Promise<void> {
  const history = await getHistory();
  const filtered = history.filter((r) => r.id !== id);
  await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(filtered));
}

export async function getRun(id: string): Promise<SimulationRun | null> {
  const history = await getHistory();
  return history.find((r) => r.id === id) || null;
}
