import { useCallback, useState } from 'react';

const STEP_MS = 750; // how long each "background task" stays in the running state
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Drives the "what's happening behind the scenes" list.
 * run(tasks, work): shows tasks one by one while `work()` (the real/mock API call) runs in
 * parallel; resolves with work's result, or marks the last task failed and rethrows.
 */
export default function useActivity() {
  const [tasks, setTasks] = useState([]);

  const setStatus = (index, status) =>
    setTasks((prev) => prev.map((t, i) => (i === index ? { ...t, status } : t)));

  const run = useCallback(async (definitions, work) => {
    setTasks(definitions.map((d) => ({ ...d, status: 'pending' })));
    const outcome = work().then(
      (value) => ({ value }),
      (error) => ({ error }),
    );

    for (let i = 0; i < definitions.length; i += 1) {
      setStatus(i, 'running');
      await sleep(STEP_MS);
      setStatus(i, 'done');
    }

    const result = await outcome;
    if (result.error) {
      setStatus(definitions.length - 1, 'failed');
      throw result.error;
    }
    return result.value;
  }, []);

  const clear = useCallback(() => setTasks([]), []);
  return { tasks, run, clear };
}
