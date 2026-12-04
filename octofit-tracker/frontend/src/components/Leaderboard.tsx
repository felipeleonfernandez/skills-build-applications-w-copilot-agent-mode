import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type LeaderboardEntry = { teamName: string; totalPoints: number; rank: number };
type LeaderboardState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'success'; entries: LeaderboardEntry[] };

export default function Leaderboard() {
  const [state, setState] = useState<LeaderboardState>({ status: 'loading' });

  useEffect(() => {
    let active = true;
    getJson<{ leaderboard: LeaderboardEntry[] }>('/api/leaderboard')
      .then(({ leaderboard }) => {
        if (active) setState({ status: 'success', entries: leaderboard });
      })
      .catch((error: unknown) => {
        if (active) {
          const detail = error instanceof Error ? `: ${error.message}` : '';
          setState({ status: 'error', message: `Unable to load leaderboard${detail}` });
        }
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <CapabilityCard title="Leaderboard" description="Compare team point totals.">
      {state.status === 'loading' && <p role="status">Loading leaderboard...</p>}
      {state.status === 'error' && <p role="alert">{state.message}</p>}
      {state.status === 'success' && state.entries.length === 0 && <p>No leaderboard rankings yet.</p>}
      {state.status === 'success' && state.entries.length > 0 && (
        <ol>
          {state.entries.map((entry) => (
            <li key={entry.rank}>
              {entry.teamName} — {entry.totalPoints} points
            </li>
          ))}
        </ol>
      )}
    </CapabilityCard>
  );
}
