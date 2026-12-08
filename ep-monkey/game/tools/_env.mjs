// Shared by Builder B's tools: playwright and the static server come from the folder in PROVEN_STACK (a proven-stack checkout) (the game folder carries no node_modules).
import { createRequire } from 'node:module';
const PS = process.env.PROVEN_STACK || new URL('../../proven-stack', import.meta.url).pathname;
export const pw = createRequire(PS + '/package.json')('playwright');
export const { serve } = await import(PS + '/tools/serve.mjs');
