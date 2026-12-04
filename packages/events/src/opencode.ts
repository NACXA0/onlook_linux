/** The custom OpenAI-compatible endpoint OpenCode runs against in this fork. */
export interface OpenCodeApiConfig {
  /** Including the `/v1` suffix an OpenAI-compatible server expects. */
  baseURL: string;
  apiKey: string;
  model: string;
}

/** What the renderer reads and writes: the config plus whether it is enough to run a session. */
export interface OpenCodeApiState {
  config: OpenCodeApiConfig;
  ready: boolean;
}

export interface OpenCodeApiSetRequest {
  baseURL: string;
  apiKey: string;
  model: string;
}
