// Copies states.json into dist for the client-side checker (progressive enhancement).
import { copyFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
mkdirSync(join(root, 'public', 'data'), { recursive: true });
copyFileSync(join(root, 'src', 'data', 'states.json'), join(root, 'public', 'data', 'states.json'));
console.log('states.json copied to public/data/');
