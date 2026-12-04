import { type HarnessId, type SetupHarnessId } from '@studio/events';
import { isConnected, type SetupFacts } from '../agents/mapping.js';

/**
 * This fork never locks Continue on the agents step: OpenCode API can be filled later
 * (chat prompts when sending without a base URL). Claude/Codex still count when already tapped.
 */
export function canContinue(_facts: Pick<SetupFacts, 'claude' | 'codex' | 'touched'>, _opencodeReady = false): boolean {
  return true;
}

export function skipsDetectedSetup(facts: Pick<SetupFacts, 'claude' | 'codex' | 'touched'>, harness: SetupHarnessId): boolean {
  return !facts.touched[harness] && isConnected(facts, harness);
}

export function harnessToRecord(store: { lastConnected: HarnessId | null }): HarnessId | undefined {
  // OpenCode is this fork's default; a never-connected onboarding records it rather than Claude.
  return store.lastConnected ?? 'opencode';
}
