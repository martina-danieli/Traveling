// Plain constants with no React Native imports (safe to use in tests).
import type { Certainty } from './types';

/** Higher = more certain. Used to pick which of your trips wins a calendar day. */
export const CERTAINTY_RANK: Record<Certainty, number> = { confirmed: 3, likely: 2, tentative: 1 };
