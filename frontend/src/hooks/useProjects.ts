import { useEffect, useState } from 'react';
import { fallbackProjects, fetchProjects } from '../lib/api';
import { withRankedProjects } from '../lib/projects';
import type { Project } from '../types';

interface ProjectsState {
  projects: Project[];
  /** `true`, sobald die API geantwortet hat oder ausgefallen ist. */
  isSettled: boolean;
}

/** Projekte aus der API. Bis zur Antwort und bei einem Ausfall gelten die Fallback-Daten. */
export function useProjects(): ProjectsState {
  const [state, setState] = useState<ProjectsState>({ projects: fallbackProjects, isSettled: false });

  useEffect(() => {
    let cancelled = false;

    fetchProjects()
      .then(({ projects }) => {
        if (!cancelled) setState({ projects: withRankedProjects(projects, fallbackProjects), isSettled: true });
      })
      .catch(() => {
        if (!cancelled) setState({ projects: fallbackProjects, isSettled: true });
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return state;
}
