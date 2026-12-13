import type { CollectionName, Entity, EntityInput } from '@groundwork/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from './api';

const key = (c: CollectionName) => ['collection', c] as const;

export function useCollection<C extends CollectionName>(c: C) {
  return useQuery({ queryKey: key(c), queryFn: () => api.list(c) });
}

export function useCreate<C extends CollectionName>(c: C) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: EntityInput<C>) => api.create(c, input),
    onSuccess: () => qc.invalidateQueries({ queryKey: key(c) }),
  });
}

export function useRemove<C extends CollectionName>(c: C) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.remove(c, id),
    // Deletes can cascade (a project takes its time entries with it), so refresh everything.
    onSuccess: () => qc.invalidateQueries({ queryKey: ['collection'] }),
  });
}

export function useResetDemo() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => api.reset(),
    onSuccess: () => qc.invalidateQueries(),
  });
}

/** Every collection at once, with empty arrays while loading. */
export function useAllData() {
  const queries = {
    jobs: useCollection('jobs'),
    projects: useCollection('projects'),
    projectSessions: useCollection('projectSessions'),
    challenges: useCollection('challenges'),
    events: useCollection('events'),
    linkedin: useCollection('linkedin'),
    intros: useCollection('intros'),
    certifications: useCollection('certifications'),
  };
  const data = <C extends CollectionName>(c: C): Entity<C>[] => (queries[c].data as Entity<C>[] | undefined) ?? [];
  return {
    isLoading: Object.values(queries).some((q) => q.isLoading),
    jobs: data('jobs'),
    projects: data('projects'),
    projectSessions: data('projectSessions'),
    challenges: data('challenges'),
    events: data('events'),
    linkedin: data('linkedin'),
    intros: data('intros'),
    certifications: data('certifications'),
  };
}
