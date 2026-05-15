import { useState, useCallback, useEffect } from 'react';
import { getHistory, deleteRun, getRun, type SimulationRun } from '../lib/storage';

export function useHistory() {
  const [runs, setRuns] = useState<SimulationRun[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const history = await getHistory();
    setRuns(history);
    setLoading(false);
  }, []);

  const remove = useCallback(async (id: string) => {
    await deleteRun(id);
    setRuns((prev) => prev.filter((r) => r.id !== id));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return { runs, loading, refresh: load, remove };
}

export function useRun(id: string | undefined) {
  const [run, setRun] = useState<SimulationRun | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    getRun(id).then((r) => {
      setRun(r);
      setLoading(false);
    });
  }, [id]);

  return { run, loading };
}
