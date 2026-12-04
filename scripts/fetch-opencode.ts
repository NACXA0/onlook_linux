#!/usr/bin/env bun
/** Download a pinned OpenCode linux-x64 CLI into apps/studio/resources/opencode/ via the npm registry. */
import { mkdirSync, writeFileSync, chmodSync, existsSync, rmSync, copyFileSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

const VERSION = process.env.OPENCODE_VERSION ?? '1.19.6';
const PACKAGE = `opencode-linux-x64@${VERSION}`;
const root = join(import.meta.dirname, '..');
const dest = join(root, 'apps/studio/resources/opencode');
const work = join('/tmp', `opencode-fetch-${VERSION}`);

mkdirSync(dest, { recursive: true });
rmSync(work, { recursive: true, force: true });
mkdirSync(work, { recursive: true });

console.log(`Packing ${PACKAGE} from npm…`);
const pack = spawnSync('npm', ['pack', PACKAGE], { cwd: work, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] });
if (pack.status !== 0) process.exit(pack.status ?? 1);
const tgz = (pack.stdout ?? '').trim().split('\n').filter(Boolean).at(-1);
if (!tgz) {
  console.error('npm pack produced no tarball name');
  process.exit(1);
}

const extract = spawnSync('tar', ['-xzf', tgz, '-C', work], { cwd: work, stdio: 'inherit' });
if (extract.status !== 0) process.exit(extract.status ?? 1);

const source = join(work, 'package/bin/opencode');
if (!existsSync(source)) {
  console.error(`Binary missing in ${source}`);
  process.exit(1);
}

const target = join(dest, 'opencode');
rmSync(target, { force: true });
copyFileSync(source, target);
chmodSync(target, 0o755);
writeFileSync(join(dest, 'VERSION'), `${VERSION}\n`);
rmSync(work, { recursive: true, force: true });
console.log(`Staged OpenCode ${VERSION} → ${target}`);
