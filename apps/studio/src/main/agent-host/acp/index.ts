import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import type { AgentConnection } from '@studio/events';
import { log } from '../../log/index.js';
import { devSwitches } from '../../env/dev-switches.js';
import { opencodeChildEnv, writeOpencodeRuntimeConfig } from '../../opencode/config.js';
import type { AgentBackend } from '../backend.js';
import { StdioRpc } from './rpc.js';
import { AcpSession, type AcpSessionOptions } from './session.js';

const logger = log('agent-host');

/** A real path, not `execSync('opencode --version')`: probing must not start a TUI. */
function which(binary: string): string | undefined {
  try {
    const found = execFileSync('which', [binary], { encoding: 'utf8' }).trim();
    return found === '' ? undefined : found;
  } catch {
    return undefined;
  }
}

/** A packaged build ships its own binary under `resourcesPath/opencode/opencode`; dev falls back to PATH. */
function packagedBin(): string | undefined {
  const resources = process.resourcesPath;
  if (resources === undefined) return undefined;
  const candidate = join(resources, 'opencode', 'opencode');
  return existsSync(candidate) ? candidate : undefined;
}

export function opencodeBin(): string | undefined {
  return devSwitches.opencodeBin ?? packagedBin() ?? which('opencode');
}

/** Ensures the isolated runtime config exists before the child reads it. */
function prepareEnv(): NodeJS.ProcessEnv {
  writeOpencodeRuntimeConfig();
  return opencodeChildEnv();
}

/**
 * The handshake is the health check: an `opencode` that starts but cannot `initialize` is as useless
 * as a missing one, and only this tells them apart.
 */
export async function probeAcpConnection(timeoutMs = 20_000): Promise<AgentConnection> {
  const bin = opencodeBin();
  if (bin === undefined) return { status: 'cli_missing', harness: 'opencode' };

  const peer = new StdioRpc(bin, ['acp'], { deadlineMs: timeoutMs, env: prepareEnv() });
  try {
    const result = (await peer.request('initialize', { protocolVersion: 1, clientCapabilities: {} })) as {
      agentInfo?: { version?: string };
    };
    logger.info('opencode acp reachable', { version: result.agentInfo?.version });
    return { status: 'ok', harness: 'opencode' };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    logger.warn('opencode acp unavailable', { error: message });
    return {
      status: message.includes('could not start') ? 'cli_missing' : 'error',
      harness: 'opencode',
      detail: message,
    };
  } finally {
    peer.close();
  }
}

export function createAcpSession(options: Omit<AcpSessionOptions, 'bin'>): AgentBackend {
  const bin = opencodeBin();
  return new AcpSession({ ...options, bin: bin ?? 'opencode', env: prepareEnv() });
}
