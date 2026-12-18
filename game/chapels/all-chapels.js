// The pilgrimage of Vellmere: five chapels in order, each a world with its own rival, rule and light.
import { gullhavenTideChapel } from './gullhaven-tide-chapel.js';
import { cinderwellKilnChapel } from './cinderwell-kiln-chapel.js';
import { mothwickMoonChapel } from './mothwick-moon-chapel.js';
import { quincebrookOrchardChapel } from './quincebrook-orchard-chapel.js';
import { highRoseCathedral } from './high-rose-cathedral.js';

export const CHAPELS = [gullhavenTideChapel, cinderwellKilnChapel, mothwickMoonChapel, quincebrookOrchardChapel, highRoseCathedral];

export function chapelById(id) {
  return CHAPELS.find((c) => c.id === id) || CHAPELS[0];
}
