import { createDemoClient } from './demoClient';
import { createHttpClient } from './httpClient';
import type { ApiClient } from './types';

/** Demo mode is on unless VITE_DEMO_MODE is set to "false". */
export const DEMO_MODE = import.meta.env.VITE_DEMO_MODE !== 'false';

export const api: ApiClient = DEMO_MODE
  ? createDemoClient()
  : createHttpClient(import.meta.env.VITE_API_URL ?? 'http://localhost:4000');

export type { ApiClient };
