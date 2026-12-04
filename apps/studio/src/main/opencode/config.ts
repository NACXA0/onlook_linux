import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { stateRoot } from '../state/root.js';
import { log } from '../log/index.js';

const logger = log('opencode');

/** The env var that carries the API key into the opencode child; the config file references it, never the key itself. */
export const OPENCODE_API_KEY_ENV = 'OPENCODE_API_KEY';

export interface OpenCodeApiConfig {
  /** Including the `/v1` suffix an OpenAI-compatible server expects. */
  baseURL: string;
  apiKey: string;
  model: string;
}

const EMPTY: OpenCodeApiConfig = { baseURL: '', apiKey: '', model: '' };

function configPath(): string {
  return join(stateRoot(), 'opencode-api.json');
}

function runtimeRoot(): string {
  return join(stateRoot(), 'opencode-runtime');
}

/** The isolated XDG roots the opencode child reads and writes from, so it never touches the user's own. */
export function opencodeRuntimeDirs(): { config: string; data: string; state: string; cache: string } {
  const root = runtimeRoot();
  return {
    config: join(root, 'config'),
    data: join(root, 'data'),
    state: join(root, 'state'),
    cache: join(root, 'cache'),
  };
}

function parse(raw: string): OpenCodeApiConfig {
  try {
    const value = JSON.parse(raw) as Partial<OpenCodeApiConfig>;
    return {
      baseURL: typeof value.baseURL === 'string' ? value.baseURL : '',
      apiKey: typeof value.apiKey === 'string' ? value.apiKey : '',
      model: typeof value.model === 'string' ? value.model : '',
    };
  } catch {
    return EMPTY;
  }
}

export function readApiConfig(): OpenCodeApiConfig {
  const path = configPath();
  if (!existsSync(path)) return EMPTY;
  return parse(readFileSync(path, 'utf8'));
}

/**
 * Only the base URL is required. API key is optional (LM Studio / local servers often need none).
 * Model is optional too: when omitted we pin a local placeholder so OpenCode still has a catalog row.
 */
export function isConfigured(config: OpenCodeApiConfig = readApiConfig()): boolean {
  return config.baseURL.trim() !== '' && /\/v\d+\/?$/.test(config.baseURL.trim());
}

/** Model id written into OpenCode when the person left the field blank. */
export function resolvedModelId(config: OpenCodeApiConfig = readApiConfig()): string {
  const model = config.model.trim();
  return model === '' ? 'default' : model;
}

export function writeApiConfig(next: OpenCodeApiConfig): void {
  writeFileSync(configPath(), `${JSON.stringify(next, null, 2)}\n`, { mode: 0o600 });
}

export function clearApiConfig(): void {
  rmSync(configPath(), { force: true });
}

/** OpenCode appends `/opencode` under each XDG root, so the config file lives one level deeper. */
export function opencodeConfigFile(): string {
  return join(opencodeRuntimeDirs().config, 'opencode', 'opencode.json');
}

/**
 * Writes `opencode.json` into the isolated config dir, pointing the `custom` provider at the stored
 * OpenAI-compatible endpoint. The API key travels through `OPENCODE_API_KEY`, never the file.
 */
export function writeOpencodeRuntimeConfig(config: OpenCodeApiConfig = readApiConfig()): void {
  const dirs = opencodeRuntimeDirs();
  for (const dir of Object.values(dirs)) mkdirSync(dir, { recursive: true });
  mkdirSync(join(dirs.config, 'opencode'), { recursive: true });

  const model = resolvedModelId(config);
  const hasKey = config.apiKey.trim() !== '';
  // Schema for OpenCode 1.x CLI (provider / npm / options). Share and telemetry stay off.
  // Empty apiKey → placeholder "local" so openai-compatible clients still send Authorization (LM Studio accepts any).
  const opencodeJson = {
    $schema: 'https://opencode.ai/config.json',
    provider: {
      custom: {
        npm: '@ai-sdk/openai-compatible',
        name: 'Custom OpenAI',
        options: {
          baseURL: config.baseURL,
          apiKey: hasKey ? `{env:${OPENCODE_API_KEY_ENV}}` : 'local',
        },
        models: {
          [model]: { name: model === 'default' ? 'Default' : model },
        },
      },
    },
    model: `custom/${model}`,
    share: 'disabled',
    experimental: {
      disable_paste_summary: true,
    },
  };

  const path = opencodeConfigFile();
  writeFileSync(path, `${JSON.stringify(opencodeJson, null, 2)}\n`, { mode: 0o600 });
  logger.info('opencode runtime config written', { path, model, hasKey });
}

/** The env the opencode child needs: the isolated XDG roots and the API key the config file references. */
export function opencodeChildEnv(): NodeJS.ProcessEnv {
  const dirs = opencodeRuntimeDirs();
  const config = readApiConfig();
  const key = config.apiKey.trim();
  return {
    ...process.env,
    // OpenCode joins these with `/opencode` itself.
    XDG_CONFIG_HOME: dirs.config,
    XDG_DATA_HOME: dirs.data,
    XDG_STATE_HOME: dirs.state,
    XDG_CACHE_HOME: dirs.cache,
    OPENCODE_CONFIG: opencodeConfigFile(),
    ...(key === '' ? {} : { [OPENCODE_API_KEY_ENV]: key }),
  };
}
