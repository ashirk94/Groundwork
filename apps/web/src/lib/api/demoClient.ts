import {
  CASCADES,
  createSeedData,
  inputSchemaFor,
  patchSchemaFor,
  type CollectionName,
  type Database,
  type Entity,
} from '@groundwork/shared';
import type { ApiClient } from './types';

const STORAGE_KEY = 'groundwork:demo-db:v2';
/** A little fake latency so loading states and animations behave like a real API. */
const LATENCY_MS = 120;
const wait = () => new Promise<void>((resolve) => setTimeout(resolve, LATENCY_MS));

function save(db: Database) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
}

function load(): Database {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as Database;
  } catch {
    // Corrupt storage: fall through and reseed.
  }
  const seed = createSeedData();
  save(seed);
  return seed;
}

/** Stores everything in localStorage, seeded with sample data on first visit. */
export function createDemoClient(): ApiClient {
  let db = load();

  const rows = <C extends CollectionName>(c: C) => db[c] as Entity<C>[];
  const commit = <C extends CollectionName>(c: C, next: Entity<C>[]) => {
    db = { ...db, [c]: next } as Database;
    save(db);
  };

  return {
    mode: 'demo',

    async list(c) {
      await wait();
      return structuredClone(rows(c));
    },

    async create(c, input) {
      await wait();
      const item = { ...inputSchemaFor(c).parse(input), id: crypto.randomUUID() } as Entity<typeof c>;
      commit(c, [item, ...rows(c)]);
      return structuredClone(item);
    },

    async update(c, id, patch) {
      await wait();
      const changes = patchSchemaFor(c).parse(patch);
      const existing = rows(c).find((r) => r.id === id);
      if (!existing) throw new Error(`No ${c} record with id ${id}`);
      const updated = { ...existing, ...changes };
      commit(c, rows(c).map((r) => (r.id === id ? updated : r)));
      return structuredClone(updated);
    },

    async replace(c, id, input) {
      await wait();
      if (!rows(c).some((r) => r.id === id)) throw new Error(`No ${c} record with id ${id}`);
      const replaced = { ...inputSchemaFor(c).parse(input), id } as Entity<typeof c>;
      commit(c, rows(c).map((r) => (r.id === id ? replaced : r)));
      return structuredClone(replaced);
    },

    async remove(c, id) {
      await wait();
      commit(c, rows(c).filter((r) => r.id !== id));
      for (const { collection, foreignKey } of CASCADES[c] ?? []) {
        const children = rows(collection) as Record<string, unknown>[];
        commit(collection, children.filter((r) => r[foreignKey] !== id) as Entity<typeof collection>[]);
      }
    },

    async reset() {
      await wait();
      db = createSeedData();
      save(db);
    },
  };
}
