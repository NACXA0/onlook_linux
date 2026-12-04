import type { WindowControlsEdge } from '@studio/events';

/** Linux joins Windows on the trailing edge so the in-app band owns minimize / maximize / close. */
export function windowControlsFor(platform: NodeJS.Platform): WindowControlsEdge {
  return platform === 'darwin' ? 'leading' : 'trailing';
}

/** Windows paints OS caption buttons over a reserve; Linux draws its own in that reserve. */
export function drawsOwnCaptionButtons(platform: NodeJS.Platform): boolean {
  return platform === 'linux';
}
