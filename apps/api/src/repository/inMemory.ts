import { randomUUID } from 'node:crypto';
import { CASCADES, createSeedData, type CollectionName, type Database, type Entity, type EntityInput } from '@groundwork/shared';
import type { Repository } from './types';

/** Keeps data in process memory, seeded with the demo data. Resets when the server restarts. */
export class InMemoryRepository implements Repository {
  private db: Database = createSeedData();

  private rows<C extends CollectionName>(c: C) {
    return this.db[c] as Entity<C>[];
  }

  private set<C extends CollectionName>(c: C, rows: Entity<C>[]) {
    this.db = { ...this.db, [c]: rows } as Database;
  }

  async list<C extends CollectionName>(c: C) {
    return structuredClone(this.rows(c));
  }

  async get<C extends CollectionName>(c: C, id: string) {
    return this.rows(c).find((r) => r.id === id);
  }

  async create<C extends CollectionName>(c: C, input: EntityInput<C>) {
    const item = { ...input, id: randomUUID() } as Entity<C>;
    this.set(c, [item, ...this.rows(c)]);
    return item;
  }

  async update<C extends CollectionName>(c: C, id: string, patch: object) {
    const existing = await this.get(c, id);
    if (!existing) return undefined;
    const updated = { ...existing, ...patch } as Entity<C>;
    this.set(c, this.rows(c).map((r) => (r.id === id ? updated : r)));
    return updated;
  }

  async replace<C extends CollectionName>(c: C, id: string, input: EntityInput<C>) {
    if (!(await this.get(c, id))) return undefined;
    const replaced = { ...input, id } as Entity<C>;
    this.set(c, this.rows(c).map((r) => (r.id === id ? replaced : r)));
    return replaced;
  }

  async remove<C extends CollectionName>(c: C, id: string) {
    const before = this.rows(c).length;
    this.set(c, this.rows(c).filter((r) => r.id !== id));
    for (const { collection, foreignKey } of CASCADES[c] ?? []) {
      const children = this.rows(collection) as Record<string, unknown>[];
      this.set(collection, children.filter((r) => r[foreignKey] !== id) as Entity<typeof collection>[]);
    }
    return this.rows(c).length < before;
  }

  async reset() {
    this.db = createSeedData();
  }
}
