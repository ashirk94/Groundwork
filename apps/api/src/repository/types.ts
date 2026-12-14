import type { CollectionName, Entity, EntityInput } from '@groundwork/shared';

/**
 * Storage abstraction. Today there's an in-memory version; a Postgres version
 * (e.g. with Prisma) implements the same interface, and the routes don't change.
 */
export interface Repository {
  list<C extends CollectionName>(collection: C): Promise<Entity<C>[]>;
  get<C extends CollectionName>(collection: C, id: string): Promise<Entity<C> | undefined>;
  create<C extends CollectionName>(collection: C, input: EntityInput<C>): Promise<Entity<C>>;
  update<C extends CollectionName>(collection: C, id: string, patch: Partial<EntityInput<C>>): Promise<Entity<C> | undefined>;
  /** Overwrite a whole record, keeping its id. */
  replace<C extends CollectionName>(collection: C, id: string, input: EntityInput<C>): Promise<Entity<C> | undefined>;
  remove<C extends CollectionName>(collection: C, id: string): Promise<boolean>;
  reset(): Promise<void>;
}
