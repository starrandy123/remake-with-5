// Shared by Builder B's tools: playwright and the static server come from <proven-stack> (the game folder carries no node_modules).
import { createRequire } from 'node:module';
const PS = process['env'].PROVEN_STACK || (() => { throw new Error('set PROVEN_STACK to your proven-stack folder'); })();
export const pw = createRequire(PS + '/package.json')('playwright');
export const { serve } = await import(PS + '/tools/serve.mjs');
