import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type Team = { _id?: string; name: string; members: string[] };
type TeamState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'success'; teams: Team[] };

export default function Teams() {
  const [state, setState] = useState<TeamState>({ status: 'loading' });

  useEffect(() => {
    let active = true;
    getJson<{ teams: Team[] }>('/api/teams')
      .then(({ teams }) => {
        if (active) setState({ status: 'success', teams });
      })
      .catch((error: unknown) => {
        if (active) {
          const detail = error instanceof Error ? `: ${error.message}` : '';
          setState({ status: 'error', message: `Unable to load teams${detail}` });
        }
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <CapabilityCard title="Teams" description="Manage teams and members.">
      {state.status === 'loading' && <p role="status">Loading teams...</p>}
      {state.status === 'error' && <p role="alert">{state.message}</p>}
      {state.status === 'success' && state.teams.length === 0 && <p>No teams yet.</p>}
      {state.status === 'success' && state.teams.length > 0 && (
        <ul>
          {state.teams.map((team, index) => (
            <li key={team._id ?? `${team.name}-${index}`}>
              {team.name} — {team.members.length} members
            </li>
          ))}
        </ul>
      )}
    </CapabilityCard>
  );
}
