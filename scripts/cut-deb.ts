#!/usr/bin/env bun
/**
 * Build the Ubuntu amd64 .deb for this fork.
 * Telemetry is compiled out. OpenCode CLI must already sit in apps/studio/resources/opencode/.
 */
import { existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

const root = join(import.meta.dirname, '..');
const opencodeBin = join(root, 'apps/studio/resources/opencode/opencode');

if (!existsSync(opencodeBin)) {
  console.error(`Missing bundled OpenCode CLI at ${opencodeBin}`);
  console.error('Run: bun scripts/fetch-opencode.ts');
  process.exit(1);
}

// fpm clones linux-unpacked (~1GB) under TMPDIR; Ubuntu's tmpfs /tmp is often too small (EDQUOT).
const builderTmp = join(root, '.scratch', 'builder-tmp');
mkdirSync(builderTmp, { recursive: true });

const env = {
  ...process.env,
  STUDIO_TELEMETRY: '0',
  CSC_IDENTITY_AUTO_DISCOVERY: 'false',
  TMPDIR: builderTmp,
  TMP: builderTmp,
  TEMP: builderTmp,
};

console.log('Building renderer + main with STUDIO_TELEMETRY=0…');
const build = spawnSync('bun', ['run', '--cwd', 'apps/studio', 'build'], {
  cwd: root,
  env,
  stdio: 'inherit',
});
if (build.status !== 0) process.exit(build.status ?? 1);

console.log('Packaging linux deb…');
const pack = spawnSync(
  'bun',
  [
    'x',
    'electron-builder',
    '--linux',
    'deb',
    '--x64',
    '--config',
    'electron-builder.yml',
    '--publish',
    'never',
  ],
  {
    cwd: join(root, 'apps/studio'),
    env,
    stdio: 'inherit',
  },
);
if (pack.status !== 0) process.exit(pack.status ?? 1);

console.log('Done. Artifacts under release/');
