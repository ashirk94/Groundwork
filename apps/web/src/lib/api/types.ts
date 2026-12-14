import type { CollectionName, Entity, EntityInput } from '@groundwork/shared';

/**
 * The only way the UI talks to data. Demo mode and the real API both implement it,
 * so switching backends never touches a component.
 */
export interface ApiClient {
  readonly mode: 'demo' | 'live';
  list<C extends CollectionName>(collection: C): Promise<Entity<C>[]>;
  create<C extends CollectionName>(collection: C, input: EntityInput<C>): Promise<Entity<C>>;
  update<C extends CollectionName>(collection: C, id: string, patch: Partial<EntityInput<C>>): Promise<Entity<C>>;
  /** Overwrite a whole record. Fields left out are cleared, unlike `update`. */
  replace<C extends CollectionName>(collection: C, id: string, input: EntityInput<C>): Promise<Entity<C>>;
  remove<C extends CollectionName>(collection: C, id: string): Promise<void>;
  /** Restore the original sample data. */
  reset(): Promise<void>;
}
