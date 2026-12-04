#!/usr/bin/env node
// Removes build artifacts and installed dependencies.
import { rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const targets = ['build', 'dist', 'node_modules'];

for (const name of targets) {
  const path = resolve(root, name);
  if (!existsSync(path)) {
    console.log(`skip    ${name} (not found)`);
    continue;
  }
  await rm(path, { recursive: true, force: true });
  console.log(`removed ${name}`);
}
