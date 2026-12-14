import cors from 'cors';
import express, { type NextFunction, type Request, type Response } from 'express';
import { inputSchemaFor, isCollectionName, patchSchemaFor, type CollectionName } from '@groundwork/shared';
import { z } from 'zod';
import { InMemoryRepository } from './repository/inMemory';
import type { Repository } from './repository/types';

const PORT = Number(process.env.PORT ?? 4000);
const CORS_ORIGIN = process.env.CORS_ORIGIN ?? 'http://localhost:5173';

// Swap this for a Postgres-backed repository when you add a real database.
const repo: Repository = new InMemoryRepository();

const app = express();
app.use(cors({ origin: CORS_ORIGIN }));
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.post('/api/demo/reset', async (_req, res) => {
  await repo.reset();
  res.status(204).end();
});

/** Resolves `:collection` or responds 404. */
function collectionParam(req: Request, res: Response): CollectionName | undefined {
  const { collection } = req.params;
  if (typeof collection === 'string' && isCollectionName(collection)) return collection;
  res.status(404).json({ error: `Unknown collection "${collection}"` });
  return undefined;
}

function validationError(res: Response, error: z.ZodError) {
  res.status(400).json({ error: 'Validation failed', issues: z.flattenError(error).fieldErrors });
}

app.get('/api/:collection', async (req, res) => {
  const c = collectionParam(req, res);
  if (c) res.json(await repo.list(c));
});

app.get('/api/:collection/:id', async (req, res) => {
  const c = collectionParam(req, res);
  if (!c) return;
  const item = await repo.get(c, req.params.id);
  if (item) res.json(item);
  else res.status(404).json({ error: 'Not found' });
});

app.post('/api/:collection', async (req, res) => {
  const c = collectionParam(req, res);
  if (!c) return;
  const parsed = inputSchemaFor(c).safeParse(req.body);
  if (!parsed.success) return validationError(res, parsed.error);
  res.status(201).json(await repo.create(c, parsed.data));
});

app.put('/api/:collection/:id', async (req, res) => {
  const c = collectionParam(req, res);
  if (!c) return;
  const parsed = inputSchemaFor(c).safeParse(req.body);
  if (!parsed.success) return validationError(res, parsed.error);
  const replaced = await repo.replace(c, req.params.id, parsed.data);
  if (replaced) res.json(replaced);
  else res.status(404).json({ error: 'Not found' });
});

app.patch('/api/:collection/:id', async (req, res) => {
  const c = collectionParam(req, res);
  if (!c) return;
  const parsed = patchSchemaFor(c).safeParse(req.body);
  if (!parsed.success) return validationError(res, parsed.error);
  const updated = await repo.update(c, req.params.id, parsed.data);
  if (updated) res.json(updated);
  else res.status(404).json({ error: 'Not found' });
});

app.delete('/api/:collection/:id', async (req, res) => {
  const c = collectionParam(req, res);
  if (!c) return;
  if (await repo.remove(c, req.params.id)) res.status(204).end();
  else res.status(404).json({ error: 'Not found' });
});

app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err);
  res.status(500).json({ error: 'Something went wrong' });
});

app.listen(PORT, () => {
  console.log(`API listening on http://localhost:${PORT}`);
});
