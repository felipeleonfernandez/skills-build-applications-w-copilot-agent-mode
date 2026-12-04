import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type WorkoutSuggestion = { _id?: string; title: string; focus?: string; reason?: string };
type WorkoutState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'success'; suggestions: WorkoutSuggestion[] };

const userEmail = 'mona@example.com';

export default function Workouts() {
  const [state, setState] = useState<WorkoutState>({ status: 'loading' });

  useEffect(() => {
    let active = true;
    getJson<{ suggestions: WorkoutSuggestion[] }>(
      `/api/workouts/suggestions/${encodeURIComponent(userEmail)}`,
    )
      .then(({ suggestions }) => {
        if (active) setState({ status: 'success', suggestions });
      })
      .catch((error: unknown) => {
        if (active) {
          const detail = error instanceof Error ? `: ${error.message}` : '';
          setState({ status: 'error', message: `Unable to load workout suggestions${detail}` });
        }
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <CapabilityCard title="Workout suggestions" description="Recommend workouts from activity patterns.">
      {state.status === 'loading' && <p role="status">Loading workout suggestions...</p>}
      {state.status === 'error' && <p role="alert">{state.message}</p>}
      {state.status === 'success' && state.suggestions.length === 0 && <p>No workout suggestions available.</p>}
      {state.status === 'success' && state.suggestions.length > 0 && (
        <ul>
          {state.suggestions.map((suggestion, index) => (
            <li key={suggestion._id ?? `${suggestion.title}-${index}`}>
              <strong>{suggestion.title}</strong>
              {suggestion.focus && <span> — {suggestion.focus}</span>}
              {suggestion.reason && <p>{suggestion.reason}</p>}
            </li>
          ))}
        </ul>
      )}
    </CapabilityCard>
  );
}
