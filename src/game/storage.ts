import { FLAVOR_ORDER } from './catalog';
import { BakeryMetaState, FlavorId } from './types';
import { ytPlayables } from './youtubePlayables';

const STORAGE_KEY = 'cake_sort_puzzle_3d_meta_v1';

function defaultCakesByFlavor(): Record<FlavorId, number> {
  const rec = {} as Record<FlavorId, number>;
  for (const f of FLAVOR_ORDER) rec[f] = 0;
  return rec;
}

export function createInitialMeta(): BakeryMetaState {
  return {
    currentLevel: 1,
    coins: 160,
    stars: 0,
    totalCakesBaked: 0,
    cakesBakedByFlavor: defaultCakesByFlavor(),
    boosters: {
      undo: 4,
      extraPlate: 2,
      shuffle: 2,
      autoBake: 1,
    },
    ownedDecor: ['counter:oak', 'plate:porcelain'],
    equippedCounter: 'oak',
    equippedPlate: 'porcelain',
    activeProps: [],
    soundEnabled: true,
    dailyClaimedDate: null,
  };
}

export function parseMeta(raw: string | null): BakeryMetaState {
  if (!raw) return createInitialMeta();
  try {
    const parsed = JSON.parse(raw) as Partial<BakeryMetaState>;
    const base = createInitialMeta();
    return {
      ...base,
      ...parsed,
      boosters: { ...base.boosters, ...(parsed.boosters ?? {}) },
      cakesBakedByFlavor: { ...base.cakesBakedByFlavor, ...(parsed.cakesBakedByFlavor ?? {}) },
      ownedDecor: Array.isArray(parsed.ownedDecor) ? parsed.ownedDecor : base.ownedDecor,
      activeProps: Array.isArray(parsed.activeProps) ? parsed.activeProps : base.activeProps,
    };
  } catch {
    return createInitialMeta();
  }
}

export function loadMeta(): BakeryMetaState {
  if (ytPlayables.isInPlayablesEnv) {
    return createInitialMeta();
  }
  try {
    return parseMeta(localStorage.getItem(STORAGE_KEY));
  } catch {
    return createInitialMeta();
  }
}

/**
 * Loads cloud save via ytgame.game.loadData() in YouTube Playables environment,
 * falling back cleanly to localStorage in local browsers.
 */
export async function loadMetaAsync(): Promise<BakeryMetaState> {
  try {
    const raw = await ytPlayables.loadCloudData();
    return parseMeta(raw);
  } catch {
    return loadMeta();
  }
}

export function saveMeta(meta: BakeryMetaState): void {
  ytPlayables.saveCloudData(meta).catch(() => {});
}
