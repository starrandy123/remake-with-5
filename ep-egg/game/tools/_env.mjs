// Shared by the film and check tools: playwright (and sharp) come from the folder in PROVEN_STACK, any folder where `npm i playwright sharp` was run (the game folder carries no node_modules); the static server is the local _serve.mjs.
import os from 'node:os';
import { createRequire } from 'node:module';
const PS = process.env.PROVEN_STACK || (os.homedir() + '/Documents/proven-stack');
export const pw = createRequire(PS + '/package.json')('playwright');
export const { serve } = await import('./_serve.mjs');
