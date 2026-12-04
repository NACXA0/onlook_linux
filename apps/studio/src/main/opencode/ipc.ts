import { IPC_INVOKE, type OpenCodeApiSetRequest, type OpenCodeApiState } from '@studio/events';
import { handle } from '../ipc/bridge.js';
import { clearApiConfig, isConfigured, readApiConfig, writeApiConfig } from './config.js';

function state(): OpenCodeApiState {
  const config = readApiConfig();
  return { config, ready: isConfigured(config) };
}

function coerce(req: unknown): OpenCodeApiSetRequest {
  const value = req as Partial<OpenCodeApiSetRequest> | null | undefined;
  return {
    baseURL: typeof value?.baseURL === 'string' ? value.baseURL.trim() : '',
    apiKey: typeof value?.apiKey === 'string' ? value.apiKey : '',
    model: typeof value?.model === 'string' ? value.model.trim() : '',
  };
}

export function registerOpencodeHandlers(): void {
  handle(IPC_INVOKE.opencodeApiState, (): OpenCodeApiState => state());

  handle(IPC_INVOKE.opencodeApiSet, (_event, req: unknown): OpenCodeApiState => {
    const next = coerce(req);
    writeApiConfig(next);
    return state();
  });

  handle(IPC_INVOKE.opencodeApiClear, (): OpenCodeApiState => {
    clearApiConfig();
    return state();
  });
}
